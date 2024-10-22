import { Component, For, createSignal, Switch, Match, Show } from "solid-js";
import { fetchRoute } from "../utils/fetchRoute";
import { A } from "@solidjs/router";
import { basePath } from "../utils/basePath";
import { Flag } from "phosphor-solid";

const FactoidList: Component = () => {
  const [searchText, setSearchText] = createSignal("");
  const [factoidList, setFactoidList] = createSignal([]);
  const [searchInProgress, setSearchInProgress] = createSignal(false);
  const [currentUserFactoids, setCurrentUserFactoids] = createSignal(true);

  function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func.apply(this, args);
      }, timeout);
    };
  }

  const fetchAndSetFactoids = debounce(async () => {
    if (searchText().length > 0) {
      let route = `manmax/factoids?q=${searchText()}`;
      if (currentUserFactoids()) {
        route += `&currentUser=true`;
      }
      const data = await fetchRoute(route);
      if (data) {
        setFactoidList(data);
      }
    }
    setSearchInProgress(false);
  });

  const onChangeSearchText = (text) => {
    setSearchInProgress(true);
    setSearchText(text);
    if (searchText().length > 0) {
      fetchAndSetFactoids();
    }
  };

  return (
    <>
      <div class="px-4">
        <input
          type="checkbox"
          checked={currentUserFactoids()}
          class="checkbox"
          oninput={(e) => {
            setCurrentUserFactoids(!currentUserFactoids());
            fetchAndSetFactoids();
          }}
        />{" "}
        Show only my Factoids
        <input
          oninput={(e) => {
            onChangeSearchText(e.currentTarget.value);
          }}
          type="text"
          class="input input-bordered w-full join-item"
          value={searchText()}
          placeholder="Type to search existing Factoids..."
        />
        <div>
          <Switch>
            <Match
              when={
                !searchInProgress() &&
                searchText().length > 0 &&
                factoidList().length === 0
              }
            >
              <div>No results found for search "{searchText()}"</div>
            </Match>
            <Match when={!searchInProgress() && factoidList().length > 0}>
              <ul>
                <For each={factoidList()}>
                  {(factoid) => (
                    <A
                      href={`${basePath}/edit/${factoid.id}`}
                      class="grid grid-cols-12 bg-primary hover:bg-primary-focus text-primary-content p-2 mt-2 rounded-md cursor-pointer"
                    >
                      <div class="col-span-7">{factoid.name}</div>
                      <Switch
                        fallback={
                          <div class="col-span-1">
                            <Flag color="black" weight="fill" size="24" />
                          </div>
                        }
                      >
                        <Match
                          when={factoid.reviewed && !factoid.problem_flagged}
                        >
                          <div class="col-span-1">
                            <Flag color="green" weight="fill" size="24" />
                          </div>
                        </Match>
                        <Match
                          when={factoid.reviewed && factoid.problem_flagged}
                        >
                          <div class="col-span-1">
                            <Flag color="red" weight="fill" size="24" />
                          </div>
                        </Match>
                      </Switch>

                      <div class="col-span-2  ">
                        <span class="text-sm uppercase font-semibold mr-1">
                          Created by:
                        </span>{" "}
                        {factoid.created_by || "?"}
                      </div>
                      <div class="col-span-2  ">
                        <span class="text-sm uppercase font-semibold mr-1">
                          Created when:
                        </span>{" "}
                        {factoid.created_when.substring(0, 10) || "?"}
                      </div>
                    </A>
                  )}
                </For>
              </ul>
            </Match>
          </Switch>
        </div>
      </div>
    </>
  );
};

export { FactoidList };

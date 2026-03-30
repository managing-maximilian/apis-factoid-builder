import {
  Component,
  For,
  createSignal,
  Switch,
  Match,
  Show,
  createEffect,
  onMount,
} from "solid-js";
import { fetchRoute } from "../utils/fetchRoute";
import { A } from "@solidjs/router";
import { basePath } from "../utils/basePath";
import { Flag } from "phosphor-solid";
import { useSearchParams } from "@solidjs/router";
import { useRouteData, useIsRouting } from "@solidjs/router";
import { Grid } from "solid-spinner";

const PAGE_SIZE = 200;

type FactoidListType = {
  created_by: string;
  created_when: string;
  id: 74534;
  modified_by: string;
  modified_when: string;
  name: string;
  problem_flagged: boolean;
  reviewed: boolean;
};

const FactoidList: Component = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const isRouting = useIsRouting();
  const routeData = useRouteData();

  const onChangeSearchText = (text) => {
    setSearchParams({ q: text });
  };

  const [userList, setUserList] = createSignal([]);

  onMount(async () => {
    const data = await fetchRoute(`manmax/users/`, "get", null);
    setUserList(data);
  });

  createEffect(() => {
    if (routeData() && routeData().count <= PAGE_SIZE) {
      setSearchParams({ page: null });
    }
  });

  return (
    <>
      <div class="px-4">
        <div class="bg-slate-300 p-4 rounded-md">
          <div class="flex items-center pb-4 uppercase font-semibold text-sm">
            <input
              id="showOnlyMyFactoids"
              type="checkbox"
              checked={searchParams.currentUser === "true"}
              class="checkbox mr-2"
              oninput={(e) => {
                setSearchParams({
                  currentUser: e.target.checked || null,
                  user: e.target.checked ? null : searchParams.user,
                });
              }}
            />{" "}
            <label for="showOnlyMyFactoids">Show only my Factoids</label>
            <fieldset
              class="flex items-center ml-12 mr-24"
              onchange={(e) =>
                setSearchParams({
                  status: e.target.id !== "showAll" ? e.target.id : null,
                })
              }
            >
              <input
                id="showAll"
                type="radio"
                name="to_show"
                class="radio mr-2 ml-4"
                checked={!searchParams.status}
              />
              <label for="showAll">All</label>
              <input
                id="unchecked"
                type="radio"
                name="to_show"
                class="radio mr-2 ml-4"
                checked={searchParams.status === "unchecked"}
              />
              <label for="unchecked">
                <Flag
                  color="black"
                  weight="fill"
                  size="20"
                  class="inline-block"
                />{" "}
                Unverified
              </label>
              <input
                id="checked"
                type="radio"
                name="to_show"
                class="radio mr-2 ml-4"
                checked={searchParams.status === "checked"}
              />
              <label for="checked">
                <Flag
                  color="green"
                  weight="fill"
                  size="20"
                  class="inline-block"
                />{" "}
                Verified
              </label>
              <input
                id="error"
                type="radio"
                name="to_show"
                class="radio mr-2 ml-4"
                checked={searchParams.status === "error"}
              />
              <label for="error">
                <Flag
                  color="red"
                  weight="fill"
                  size="20"
                  class="inline-block"
                />{" "}
                With Errors
              </label>
              <input
                id="containsUnreconciled"
                type="radio"
                name="containsUnreconciled"
                class="radio mr-2 ml-4"
                checked={searchParams.status === "containsUnreconciled"}
              />
              <label for="containsUnreconciled">
                <Flag
                  color="orange"
                  weight="fill"
                  size="20"
                  class="inline-block"
                />{" "}
                Unreconciled / Unknown Type
              </label>
            </fieldset>
            Filter by user
            <select
              class="select w-full max-w-xs select-bordered ml-2"
              onchange={(e) => {
                const value = e.target.selectedOptions[0].textContent;
                if (value === "All") {
                  setSearchParams({
                    currentUser: searchParams.currentUser,
                    user: null,
                  });
                } else {
                  setSearchParams({ user: value, currentUser: null });
                }
              }}
            >
              <option selected={!searchParams.user}>All</option>
              <For each={userList()}>
                {(username) => (
                  <option selected={searchParams.user == username}>
                    {username}
                  </option>
                )}
              </For>
            </select>
          </div>
          <input
            oninput={(e) => {
              onChangeSearchText(e.currentTarget.value);
            }}
            type="text"
            class="input input-bordered w-full join-item "
            value={searchParams.q || ""}
            placeholder="Type to search existing Factoids..."
          />
        </div>
        <Show
          when={routeData()}
          fallback={
            <div class="w-full mt-12 flex justify-center">
              <Grid height={40} width={40} />
            </div>
          }
        >
          <div class="mt-6 mb-12 bg-slate-400 p-4 rounded-md text-sm">
            <Show when={routeData()}>
              <div class="badge badge-primary mr-1">{routeData().count}</div>{" "}
              <span class="uppercase font-semibold">
                Factoid
                {(routeData().count > 1 || routeData().count == 0) && "s"} found
              </span>
            </Show>

            <Show when={routeData() && routeData().count > PAGE_SIZE}>
              <span class="ml-12 mr-4 uppercase font-semibold">PAGE</span>
              <div class="join">
                <For
                  each={[
                    ...Array(Math.ceil(routeData().count / PAGE_SIZE)).keys(),
                  ].map((i) => i + 1)}
                >
                  {(pageNumber) => (
                    <button
                      onclick={() =>
                        setSearchParams({
                          page: pageNumber === 1 ? null : pageNumber,
                        })
                      }
                      class="join-item btn btn-sm"
                      classList={{
                        "btn-active":
                          (!searchParams.page && pageNumber === 1) ||
                          searchParams.page == pageNumber.toString(),
                      }}
                    >
                      {pageNumber}
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </Show>

        <div>
          <Switch>
            <Match when={routeData() && routeData().factoids.length > 0}>
              <ul>
                <For each={routeData().factoids}>
                  {(factoid) => (
                    <A
                      href={`${basePath}/edit/${factoid.id}`}
                      class="grid grid-cols-12 bg-primary hover:bg-primary-focus text-primary-content p-2 mt-2 rounded-md cursor-pointer"
                    >
                      <div class="col-span-6 text-sm">
                        {factoid.name.length > 300
                          ? factoid.name.substring(0, 300) + " ... "
                          : factoid.name}
                      </div>
                      <Switch
                        fallback={
                          <div class="col-span-1">
                            <Flag color="black" weight="fill" size="24" />
                          </div>
                        }
                      >
                        <Match when={factoid.contains_unreconciled}>
                          <div class="col-span-1">
                            <Flag color="orange" weight="fill" size="24" />
                          </div>
                        </Match>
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

                      <div class="col-span-4 grid grid-cols-10 ">
                        <div class="text-xs col-span-3 flex items-center">
                          <span class="uppercase font-semibold mr-2">
                            Created:
                          </span>
                          {factoid.created_by || "?"}
                        </div>
                        <div class="text-xs col-span-1 flex items-center">
                          {factoid.created_when.substring(0, 10) || "?"}
                        </div>
                        <div class="col-span-2" />
                        <div class="text-xs col-span-3 flex items-center">
                          <span class="uppercase font-semibold mr-2">
                            Modified:
                          </span>
                          {factoid.modified_by || "?"}
                        </div>
                        <div class="text-xs col-span-1 flex items-center">
                          {factoid.modified_when.substring(0, 10) || "?"}
                        </div>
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

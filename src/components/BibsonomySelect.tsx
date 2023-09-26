import { Component, For, createSignal, Switch, Match, Show } from "solid-js";
import { X } from "phosphor-solid";
import { getCookies } from "../utils/cookies";

import { fetchRoute } from "../utils/fetchRoute";
import { ThreeDots, Grid } from "solid-spinner";

const BibsonomySelect: Component = (props) => {
  const [currentText, setCurrentText] = createSignal("");
  const [options, setOptions] = createSignal([]);
  const [loadingSearches, setLoadingSearches] = createSignal(false);

  const onSelectOption = (item) => {
    props.setValue(item);
    addToMostRecents(item);
  };

  const onSetCurrentText = (text) => {
    setCurrentText(text);
    if (text.length > 0) {
      fetchAndSetOptions();
    } else {
      setOptions([]);
    }
  };

  function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func.apply(this, args);
      }, timeout);
    };
  }

  const fetchAndSetOptions = debounce(async () => {
    if (currentText().length > 0) {
      setLoadingSearches(true);
      const data = await fetchRoute(
        `bibsonomy/autocomplete/?q=${currentText()}`
      );

      setOptions(data.results);
      setLoadingSearches(false);
      setFocusedItem(0);
      focusedElement.scrollIntoView({
        block: "nearest",
        inline: "start",
      });
    }
  }, 600);

  const [showMenu, setShowMenu] = createSignal(false);
  const [menuHovered, setMenuHovered] = createSignal(false);
  const [focusedItem, setFocusedItem] = createSignal(0);

  let focusedElement;
  let unfocusedElement;

  const onInputKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      if (focusedItem() !== 0) {
        setFocusedItem(focusedItem() - 1);
        if (focusedElement) {
          focusedElement.scrollIntoView({
            block: "nearest",
            inline: "start",
          });
        }
      }
    }
    if (e.key === "ArrowDown") {
      if (focusedItem() < options().length) {
        setFocusedItem(focusedItem() + 1);
        if (focusedElement) {
          focusedElement.scrollIntoView({
            block: "nearest",
            inline: "start",
          });
        }
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      onSelectOption(options()[focusedItem()]);
    }
  };

  const setDetails = (field, value) => {
    props.setValue({ ...props.value, [field]: value });
  };

  const addToMostRecents = (sourceData) => {
    if (!localStorage.getItem("sourcesMostRecent")) {
      localStorage.setItem("sourcesMostRecent", JSON.stringify([sourceData]));
    } else {
      const sourcesMostRecent = JSON.parse(
        localStorage.getItem("sourcesMostRecent")
      );
      const currentIds = sourcesMostRecent.map((source) => source.id);
      if (!currentIds.includes(sourceData.id)) {
        sourcesMostRecent.unshift(sourceData);
        if (sourcesMostRecent.length > 4) {
          sourcesMostRecent.pop();
        }
        setSourcesMostRecentSignal(sourcesMostRecent);
        localStorage.setItem(
          "sourcesMostRecent",
          JSON.stringify(sourcesMostRecent)
        );
      }
    }
  };

  const getSourcesMostRecent = () => {
    const loadedMostRecentSources = localStorage.getItem("sourcesMostRecent");
    if (loadedMostRecentSources) {
      const sourcesMostRecent = JSON.parse(loadedMostRecentSources);

      return sourcesMostRecent;
    }
    return [];
  };
  const [sourcesMostRecentSignal, setSourcesMostRecentSignal] = createSignal(
    getSourcesMostRecent()
  );

  const clearSourcesMostRecent = () => {
    localStorage.setItem("sourcesMostRecent", JSON.stringify([]));
    setSourcesMostRecentSignal([]);
  };

  return (
    <div>
      <Switch>
        <Match when={props.value}>
          <div class="grid grid-cols-12">
            <div class="flex justify-between  items-center join col-span-12 mb-5  bg-primary-focus rounded-md text-sm p-0  text-primary-content hover:bg-primary-focus">
              <div class="join-item p-3" innerHTML={props.value.text}></div>
              <button
                class="join-item btn h-full aspect-square  btn-secondary"
                onclick={() => props.setValue(null)}
              >
                <X color="white" weight="bold" />
              </button>
            </div>
            <div class="col-span-1 uppercase font-semibold text-sm flex items-center">
              Seitenanfang
            </div>
            <div class="col-span-3">
              <input
                value={props.value.pages_start}
                type="number"
                class="input input-bordered w-fit font-normal"
                oninput={(e) =>
                  setDetails("pages_start", e.currentTarget.value)
                }
              />
            </div>
            <div class="col-span-1 uppercase font-semibold text-sm flex items-center">
              Seitenende
            </div>
            <div class="col-span-3">
              <input
                value={props.value.pages_end}
                type="number"
                class="input input-bordered w-fit font-normal"
                oninput={(e) => setDetails("pages_end", e.currentTarget.value)}
              />
            </div>
            <div class="col-span-1 uppercase font-semibold text-sm flex items-center">
              Folio
            </div>
            <div class="col-span-3">
              <input
                value={props.value.folio || ""}
                type="text"
                class="input input-bordered w-fit font-normal"
                oninput={(e) => setDetails("folio", e.currentTarget.value)}
              />
            </div>
          </div>
        </Match>
        <Match when={!props.value}>
          <div class="relative">
            <h1
              class="mb-3 absolute text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md -top-12"
              classList={{
                "-top-14": sourcesMostRecentSignal().length > 0,
              }}
            >
              Quelle auswählen...
            </h1>
            <Show when={sourcesMostRecentSignal().length > 0}>
              <div class="uppercase font-semibold mb-4 mt-2 flex items-center">
                Zuletzt verwendet
                <button
                  onclick={clearSourcesMostRecent}
                  class="ml-4 btn-xs btn btn-secondary"
                >
                  Löschen
                </button>
              </div>
              <ul>
                <For each={sourcesMostRecentSignal()}>
                  {(source) => (
                    <li
                      onclick={() => onSelectOption(source)}
                      innerHTML={source.text}
                      class="flex p-3 justify-between join col-span-12 mb-5  bg-primary rounded-md text-xs  text-primary-content hover:bg-primary-focus hover:cursor-pointer"
                    ></li>
                  )}
                </For>
              </ul>
              <div class=" border-b mt-3 mb-4 col-span-12" />
            </Show>
          </div>
          <div class="uppercase font-semibold mb-4">Suche </div>

          <div class="flex">
            <Show when={loadingSearches()}>
              <div class="flex items-center mr-4">
                <Grid width="40" height="20" />
              </div>
            </Show>
            <input
              placeholder="Search Zotero library for source..."
              oninput={(e) => onSetCurrentText(e.currentTarget.value)}
              type="text"
              class="input input-bordered w-full font-normal transition-all"
              value={currentText()}
              onFocusIn={() => setShowMenu(true)}
              onFocusOut={() => {
                !menuHovered() && setShowMenu(false);
              }}
              onkeydown={onInputKeyDown}
            />
          </div>

          <Show when={options().length > 0 && showMenu()}>
            <div
              class="border rounded-sm shadow-md mt-2 p-2"
              onmouseenter={() => setMenuHovered(true)}
              onmouseleave={() => setMenuHovered(false)}
            >
              <ul class="overflow-y-scroll max-h-60">
                <For each={options()}>
                  {(option, index) => (
                    <Switch>
                      <Match when={index() === focusedItem()}>
                        <li
                          ref={focusedElement}
                          onclick={() => onSelectOption(option)}
                          class="p-3 bg-primary-focus mb-3 rounded-md text-xs  text-primary-content hover:bg-primary-focus hover:cursor-pointer"
                          innerHTML={option.text}
                        ></li>
                      </Match>
                      <Match when={index() !== focusedItem()}>
                        <li
                          onmouseover={() => setFocusedItem(index())}
                          onclick={() => onSelectOption(option)}
                          class="p-3 bg-primary mb-3 rounded-md text-xs  text-primary-content hover:bg-primary-focus hover:cursor-pointer"
                          innerHTML={option.text}
                        ></li>
                      </Match>
                    </Switch>
                  )}
                </For>
              </ul>
            </div>
          </Show>
        </Match>
      </Switch>
    </div>
  );
};

export { BibsonomySelect };

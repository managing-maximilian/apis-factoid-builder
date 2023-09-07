import {
  Component,
  Switch,
  Match,
  createSignal,
  createEffect,
  For,
  Show,
} from "solid-js";
import { fetchRoute } from "../utils/fetchRoute";

const EditRelationToEntityInput: Component = (props) => {
  const [currentText, setCurrentText] = createSignal("");
  const [options, setOptions] = createSignal([]);

  const OPTIONS = [{ id: 1, label: "John Smith", __entity_type__: "Person" }];

  const onChangeInputText = (text) => {
    setCurrentText(text);
    fetchAndSetOptions();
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
      console.log("searching...", currentText());

      const data = await fetchRoute(
        `manmax/autocomplete/${props.sourceType}/${
          props.fieldName
        }?q=${currentText()}`
      );

      setOptions(data);
    }
  });

  const onSelectOption = (option) => {
    props.setValue([...props.value, option]);
    setOptions([]);
  };

  const [showMenu, setShowMenu] = createSignal(false);
  const [menuHovered, setMenuHovered] = createSignal(false);
  const [focusedItem, setFocusedItem] = createSignal(0);

  let focusedElement;
  let unfocusedElement;

  const onInputKeyDown = (e) => {
    console.log(e.key);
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

  const removeSelection = (index) => {
    props.setValue(props.value.filter((item, idx) => idx !== index));
  };

  return (
    <div class="w-full">
      <ul>
        <For each={props.value}>
          {(item, index) => (
            <li>
              <div class="join mb-2">
                <div class="join-item btn btn-accent btn-sm hover:bg-accent text-xs">
                  {item.__object_type__}
                </div>
                <div class="join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary">
                  {item.label}
                </div>
                <button
                  class="join-item btn btn-secondary btn-sm"
                  onclick={() => removeSelection(index())}
                >
                  X
                </button>
              </div>
            </li>
          )}
        </For>
      </ul>
      <div>
        <input
          oninput={(e) => onChangeInputText(e.currentTarget.value)}
          type="text"
          class="input input-bordered w-full"
          value={currentText()}
          onFocusIn={() => setShowMenu(true)}
          onFocusOut={() => {
            !menuHovered() && setShowMenu(false);
          }}
          onkeydown={onInputKeyDown}
        />
      </div>
      <Show when={options().length > 0 && showMenu()}>
        <ul
          class="max-h-40 overflow-y-scroll border rounded-sm shadow-md mt-2 p-2"
          onmouseenter={() => setMenuHovered(true)}
          onmouseleave={() => setMenuHovered(false)}
        >
          <For each={options()}>
            {(option, index) => (
              <Switch>
                <Match when={index() === focusedItem()}>
                  <li
                    class="block join rounded-md mb-5 cursor-pointer"
                    onclick={() => onSelectOption(option)}
                    ref={focusedElement}
                  >
                    <span
                      class="join-item bg-accent p-3 uppercase text-xs text-accent-content font-semibold"
                      classList={{
                        "bg-accent-focus": index() === focusedItem(),
                        "bg-accent": index() !== focusedItem(),
                      }}
                    >
                      {option.__object_type__}
                    </span>
                    <span
                      class="join-item max-w-fit p-3 text-xs text-primary-content"
                      classList={{
                        "bg-primary-focus": index() === focusedItem(),
                        "bg-primary": index() !== focusedItem(),
                      }}
                    >
                      {option.label}
                    </span>
                  </li>
                </Match>
                <Match when={index() !== focusedItem()}>
                  <li
                    class="block join rounded-md mb-5 cursor-pointer"
                    onclick={() => onSelectOption(option)}
                  >
                    <span
                      class="join-item bg-accent p-3 uppercase text-xs text-accent-content font-semibold"
                      classList={{
                        "bg-accent-focus": index() === focusedItem(),
                        "bg-accent": index() !== focusedItem(),
                      }}
                    >
                      {option.__object_type__}
                    </span>
                    <span
                      class="join-item max-w-fit p-3 text-xs text-primary-content"
                      classList={{
                        "bg-primary-focus": index() === focusedItem(),
                        "bg-primary": index() !== focusedItem(),
                      }}
                    >
                      {option.label}
                    </span>
                  </li>
                </Match>
              </Switch>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
};

export { EditRelationToEntityInput };

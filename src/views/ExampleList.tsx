import { A, useRouteData, useSearchParams } from "@solidjs/router";
import { createEffect, For, Show } from "solid-js";
import { basePath } from "../utils/basePath";

const ExampleList = () => {
  const routeData = useRouteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const onChangeSearchText = (text) => {
    setSearchParams({ q: text });
  };

  return (
    <div class="mx-4">
      <h1 class="text-lg uppercase font-semibold mb-4">EXAMPLES</h1>
      <input
        oninput={(e) => {
          onChangeSearchText(e.currentTarget.value);
        }}
        type="text"
        class="input input-bordered w-full join-item mb-4"
        value={searchParams.q || ""}
        placeholder="Type to search existing Examples..."
      />

      <Show when={routeData()}>
        <For each={routeData()}>
          {(example) => (
            <A
              href={`${basePath}/example/${example.id}`}
              class="grid grid-cols-12 bg-primary hover:bg-primary-focus text-primary-content p-2 mt-2 rounded-md cursor-pointer"
            >
              <div class="col-span-6 text-sm flex items-center">
                {example.name}
              </div>
              <div class="col-span-6">
                <For each={example.referenced_types}>
                  {(t) => (
                    <div class="inline-block bg-slate-600 mx-1 rounded-sm uppercase text-xs p-1 text-white font-semibold">
                      {t.verbose_name}
                    </div>
                  )}
                </For>
              </div>
            </A>
          )}
        </For>
      </Show>
    </div>
  );
};

export { ExampleList };

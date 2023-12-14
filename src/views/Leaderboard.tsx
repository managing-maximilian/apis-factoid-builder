import {
  Component,
  For,
  createSignal,
  Switch,
  Match,
  createEffect,
  Show,
} from "solid-js";
import { useRouteData, useIsRouting } from "@solidjs/router";

const Leaderboard: Component = () => {
  const loadedData = useRouteData();

  createEffect(() => console.log(loadedData()));

  return (
    <Show when={loadedData()}>
      <h1 class="text-5xl ml-4">Leaderboard!</h1>
      <div class="ml-4 mt-4">
        <For each={Object.entries(loadedData())}>
          {([name, score], index) => (
            <div class="flex flex-row border-b mx-2">
              <div class="text-xl mr-2">{name}: </div>
              <div class="text-xl">
                {score} <Show when={index() === 0}>🥳</Show>
              </div>
            </div>
          )}
        </For>
      </div>
    </Show>
  );
};

export { Leaderboard };

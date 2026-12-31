import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** Which arrangement to show: `?<param>=<option>` if the URL names a known one, else the default. */
export default function useVariant<T extends string>(
  param: string,
  options: readonly T[],
  fallback: T,
): T {
  return useSyncExternalStore(
    subscribe,
    () => {
      const wanted = new URLSearchParams(window.location.search).get(param)
      return options.find((o) => o === wanted) ?? fallback
    },
    () => fallback,
  )
}

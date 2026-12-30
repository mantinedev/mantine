import { useCallback, useReducer } from 'react';

type UseToggleAction<T> = (value?: React.SetStateAction<T>) => void;
export type UseToggleReturnValue<T> = [T, UseToggleAction<T>];

export function useToggle<T = boolean>(
  options: readonly T[] = [false, true] as any
): UseToggleReturnValue<T> {
  const [[option], dispatch] = useReducer(
    (state: readonly T[], args: Parameters<UseToggleAction<T>>) => {
      const [action] = args;
      const value = action instanceof Function ? action(state[0]) : action;
      let index = 1;

      if (args.length > 0) {
        const optionIndex = Number.isNaN(value)
          ? state.findIndex(Number.isNaN)
          : state.indexOf(value as T);
        index = Math.abs(optionIndex);
      }

      return state.slice(index).concat(state.slice(0, index));
    },
    options
  );
  const toggle = useCallback<UseToggleAction<T>>((...args) => dispatch(args), []);

  return [option, toggle];
}

export namespace useToggle {
  export type ReturnValue<T> = UseToggleReturnValue<T>;
}

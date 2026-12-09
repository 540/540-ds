// Stories that pass JSX as args (Carousel's items, Sheet's children) share those elements across renders.
// On Preact the vnodes are not frozen: after a render they point to their parent and children, so
// Storybook finds a cycle when it infers the arg types of the next story and warns. It is an artifact of
// running the React stories on Preact, not a problem of the stories: silence that warning and only that.
const CYCLE_IN_ARG = "We've detected a cycle in arg";

const warn = console.warn.bind(console);
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && args[0].startsWith(CYCLE_IN_ARG)) return;
  warn(...args);
};

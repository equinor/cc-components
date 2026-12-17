import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { Workspace } from '../components/Workspace';
import { useSetActiveTab } from '../hooks/useTab';
import { Tab } from '../types';

let setTab: (name: string) => void = () => {};
const Grabber = () => {
  setTab = useSetActiveTab();
  return <header />;
};
const tab = (name: string): Tab => ({
  name,
  Component: () => <div>{name}</div>,
  TabIcon: () => <span />,
  CustomHeader: Grabber,
});
const tabs = [tab('grid'), tab('garden'), tab('powerbi')];

type TrackedEvent = { name: string; properties: { tabName: string } };

let trackEvent: ReturnType<typeof vi.fn>;
let originalAi: unknown;
const events = (fn = trackEvent) =>
  fn.mock.calls.map(([e]: [TrackedEvent]) => `${e.name}:${e.properties.tabName}`);

beforeEach(() => {
  originalAi = (window as any).ai;
  trackEvent = vi.fn();
  (window as any).ai = { trackEvent };
});

afterEach(() => {
  (window as any).ai = originalAi;
});

it('logs one TabShown with the starting tab, and re-renders add nothing', () => {
  const { rerender } = render(
    <Workspace tabs={tabs} defaultTab="garden" providers={[]} />
  );
  rerender(<Workspace tabs={[...tabs]} defaultTab="garden" providers={[]} />);
  rerender(<Workspace tabs={[...tabs]} defaultTab="garden" providers={[]} />);
  expect(events()).toEqual(['TabShown:garden']);
});

it('logs TabShown on mount, then only TabChanged on a switch', () => {
  render(<Workspace tabs={tabs} defaultTab="grid" providers={[]} />);
  act(() => setTab('powerbi'));
  expect(events()).toEqual(['TabShown:grid', 'TabChanged:powerbi']);
});

it('sends TabChanged to the window.ai present at switch time, not at mount', () => {
  const stale = vi.fn();
  (window as any).ai = { trackEvent: stale };
  render(<Workspace tabs={tabs} defaultTab="grid" providers={[]} />);

  const fresh = vi.fn();
  (window as any).ai = { trackEvent: fresh };
  act(() => setTab('powerbi'));

  expect(events(fresh)).toEqual(['TabChanged:powerbi']);
  expect(events(stale)).not.toContain('TabChanged:powerbi');
});

it('logs a new TabShown when the workspace remounts with a new key', () => {
  const { rerender } = render(
    <Workspace key="a" tabs={tabs} defaultTab="garden" providers={[]} />
  );
  rerender(<Workspace key="b" tabs={tabs} defaultTab="powerbi" providers={[]} />);
  expect(events()).toEqual(['TabShown:garden', 'TabShown:powerbi']);
});

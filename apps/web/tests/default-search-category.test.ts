import { expect, test } from "bun:test";
import { searchCategoryFilter } from "../src/lib/default-search-category";
import type { SearchFiltersResponse } from "../src/types/api";

function filters(...values: string[]): SearchFiltersResponse {
  const contentFilters = values.map((value, index) => ({
    value,
    label: value.split("|").pop() ?? value,
    isDefault: index === 0,
  }));
  return { contentFilters, sortFilters: [] };
}

const youtube = filters("|0|all", "|1|videos", "|2|channels", "YouTube Music|6|music_videos");

test("a new search opens in the chosen category", () => {
  expect(searchCategoryFilter(youtube, "videos")).toBe("|1|videos");
  expect(searchCategoryFilter(youtube, "channels")).toBe("|2|channels");
});

test("everything stays everything", () => {
  expect(searchCategoryFilter(youtube, "all")).toBeUndefined();
});

test("a service without the category shows everything", () => {
  const niconico = filters("|0|all", "|1|lives", "|2|playlists");
  expect(searchCategoryFilter(niconico, "videos")).toBeUndefined();
});

test("a service that already opens on the category needs no filter", () => {
  const bilibili = filters("|0|videos", "|1|lives", "|2|channels");
  expect(searchCategoryFilter(bilibili, "videos")).toBeUndefined();
});

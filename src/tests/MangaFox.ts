/* eslint-disable @typescript-eslint/no-unused-expressions */
import { type TestLogger } from "@paperback/types";
import { expect } from "chai";

import { MangaFox } from "../MangaFox/main.js";
import sourceInfo from "../MangaFox/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("MangaFox tests", logger);
  registerDefaultTests(suite, MangaFox, sourceInfo);

  for (const section of await MangaFox.getDiscoverSections()) {
    suite.test(`discover: ${section.id}`, async () => {
      const results = await MangaFox.getDiscoverSectionItems(section, undefined);
      expect(results.items).not.be.empty;
    });
  }

  suite.test("covers use https", async () => {
    const manga = await MangaFox.getMangaDetails("overlord");
    expect(manga.mangaInfo.thumbnailUrl).to.match(/^https:\/\//);
  });

  suite.test("chapter pages come from the mobile reader", async () => {
    const manga = await MangaFox.getMangaDetails("only_sense_online");
    const chapters = await MangaFox.getChapters(manga);
    const chapter = chapters.find((c) => c.additionalInfo?.path?.includes("/"));
    expect(chapter, "a chapter with a volume in its path").to.exist;
    const roll = await MangaFox.getRollPages(chapter!);
    expect(roll).not.be.empty;
    const details = await MangaFox.getChapterDetails(chapter!);
    expect("pages" in details && details.pages).to.deep.equal(roll);
  });

  suite.test("webtoon chapters still load", async () => {
    const manga = await MangaFox.getMangaDetails("tower_of_god");
    const [latest] = await MangaFox.getChapters(manga);
    const details = await MangaFox.getChapterDetails(latest!);
    expect("pages" in details && details.pages.length).to.be.greaterThan(1);
  });

  await suite.run();
}

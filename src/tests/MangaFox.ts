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

  await suite.run();
}

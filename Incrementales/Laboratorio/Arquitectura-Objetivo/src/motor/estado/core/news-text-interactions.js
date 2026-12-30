// The text-consumption transitions own these two persisted counters, not rendering or seen-news tracking.
export const NewsTextInteractions = {
  consumeQueuePosition() { return player.news.specialTickerData.newsQueuePosition--; },
  consumeEiffelChapterIndex() {
    const data = player.news.specialTickerData;
    const chapter = data.eiffelTowerChapter;
    data.eiffelTowerChapter = (data.eiffelTowerChapter + 1) % 5;
    return chapter;
  }
};

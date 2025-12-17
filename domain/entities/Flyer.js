// Flyerエンティティ定義
class Flyer {
  constructor({id, prefCode, title, place, eventPeriod, description, image, url, likeCount, createdAt, updatedAt}) {
    this.id = id;
    this.prefCode = prefCode;
    this.title = title;
    this.place = place;
    this.eventPeriod = eventPeriod;
    this.description = description;
    this.image = image;
    this.url = url;
    this.likeCount = likeCount;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

module.exports = Flyer;

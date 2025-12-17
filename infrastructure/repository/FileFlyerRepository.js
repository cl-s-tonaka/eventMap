// FileFlyerRepository: JSONファイル永続化実装
const fs = require('fs');
const path = require('path');
const Flyer = require('../../domain/entities/Flyer');
const FlyerRepository = require('../../usecase/ports/FlyerRepository');
const DATA_PATH = path.join(__dirname, '../../data/flyers.json');

class FileFlyerRepository extends FlyerRepository {
  async listByPref(prefCode) {
    const flyers = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    return flyers.filter(f => f.prefCode === prefCode).map(f => new Flyer(f));
  }
  async create(flyer) {
    const flyers = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    flyers.push(flyer);
    fs.writeFileSync(DATA_PATH, JSON.stringify(flyers, null, 2));
  }
  async incrementLike(flyerId) {
    const flyers = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    const idx = flyers.findIndex(f => f.id === flyerId);
    if (idx >= 0) {
      flyers[idx].likeCount = (flyers[idx].likeCount || 0) + 1;
      flyers[idx].updatedAt = new Date().toISOString();
      fs.writeFileSync(DATA_PATH, JSON.stringify(flyers, null, 2));
    }
  }
}

module.exports = FileFlyerRepository;

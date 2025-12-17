// FlyerRepositoryインタフェース
class FlyerRepository {
  /**
   * @param {string} prefCode
   * @returns {Promise<Flyer[]>}
   */
  async listByPref(prefCode) { throw new Error('not implemented'); }
  /**
   * @param {Flyer} flyer
   * @returns {Promise<void>}
   */
  async create(flyer) { throw new Error('not implemented'); }
  /**
   * @param {string} flyerId
   * @returns {Promise<void>}
   */
  async incrementLike(flyerId) { throw new Error('not implemented'); }
}

module.exports = FlyerRepository;

import { master_gender } from '@models';
import { NotFoundError } from '@helpers';

/**
 * A class representing a database query to retrieve master gender data.
 *
 * @class MasterGenderService
 * @static
 * @throws {Error} Throws an error if there's an issue with fetching data.
 */
class MasterGenderService {
  /**
   * Fetches all master gender records from the database.
   *
   * @returns {Promise<object[]>} - List of all genders.
   * @throws {NotFoundError} - If no genders are found.
   * @throws {Error} - If query fails.
   */
  static async getAll(): Promise<object[]> {
    try {
      const result = await master_gender.findAll({
        attributes: [
          'id',
          'name',
          'description',
          'is_active',
        ],
        order: [['id', 'ASC']],
      });

      if (!result || result.length === 0) {
        throw new NotFoundError('No genders found');
      }

      return result.map((item) => item.toJSON());
    } catch (error: any) {
      console.error('MasterGenderService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { MasterGenderService };

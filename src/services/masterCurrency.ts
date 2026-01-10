import { master_currency } from '@models';

class MasterCurrencyService {
  static async getAll(): Promise<object[]> {
    try {
      const result = await master_currency.findAll({
        attributes: ['id', 'name', 'description', 'is_active'],
        where: {
          is_active: true,
        },
        order: [['id', 'ASC']],
      });

      return result.map(item => item.toJSON());
    } catch (error: any) {
      console.error('MasterCurrencyService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { MasterCurrencyService };

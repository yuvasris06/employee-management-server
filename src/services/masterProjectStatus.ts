import { master_project_status } from '@models';

class MasterProjectStatusService {
  static async getAll(): Promise<object[]> {
    try {
      const result = await master_project_status.findAll({
        attributes: ['id', 'name', 'description', 'is_active'],
        where: {
          is_active: true,
        },
        order: [['id', 'ASC']],
      });

      return result.map(item => item.toJSON());
    } catch (error: any) {
      console.error('MasterProjectStatusService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { MasterProjectStatusService };

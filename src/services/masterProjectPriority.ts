import { master_project_priority } from '@models';

class MasterProjectPriorityService {
  static async getAll(): Promise<object[]> {
    try {
      const result = await master_project_priority.findAll({
        attributes: ['id', 'name', 'description', 'is_active'],
        where: {
          is_active: true,
        },
        order: [['id', 'ASC']],
      });

      return result.map(item => item.toJSON());
    } catch (error: any) {
      console.error('MasterProjectPriorityService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { MasterProjectPriorityService };

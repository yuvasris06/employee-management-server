import { master_task_status } from '@models';

class MasterTaskStatusService {
  static async getAll(): Promise<object[]> {
    try {
      const result = await master_task_status.findAll({
        attributes: ['id', 'name', 'description', 'is_active'],
        where: {
          is_active: true,
        },
        order: [['id', 'ASC']],
      });

      return result.map(item => item.toJSON());
    } catch (error: any) {
      console.error('MasterTaskStatusService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { MasterTaskStatusService };

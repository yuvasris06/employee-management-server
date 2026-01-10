import { MasterProjectPriorityService } from '@services';

export const getMasterProjectPriorities = async (): Promise<object[]> => {
  const priorities = await MasterProjectPriorityService.getAll();
  return priorities;
};

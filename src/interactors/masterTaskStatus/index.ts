import { MasterTaskStatusService } from '@services';

export const getMasterTaskStatuses = async (): Promise<object[]> => {
  const statuses = await MasterTaskStatusService.getAll();
  return statuses;
};

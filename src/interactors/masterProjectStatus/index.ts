import { MasterProjectStatusService } from '@services';

export const getMasterProjectStatuses = async (): Promise<object[]> => {
  const statuses = await MasterProjectStatusService.getAll();
  return statuses;
};

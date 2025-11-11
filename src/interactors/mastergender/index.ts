import { MasterGenderService } from '@services';

/**
 * Retrieves all master gender records through service layer.
 *
 * @returns {Promise<object[]>} - List of gender records.
 */
export const getMasterGenders = async (): Promise<object[]> => {
  const genders = await MasterGenderService.getAll();
  return genders;
};

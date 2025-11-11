import { MasterUserRoleService } from '@services';


/*
 * Retrieves all master user roles from the database.
 *
 * @returns {Promise<object[]>} - List of all master user roles.
 * @throws {NotFoundError} - If no master user roles are found.
 * @throws {Error} - If query fails.
 */

export async function getMasterUserRoles() {
  const result = await MasterUserRoleService.getAll();
  return result;
}

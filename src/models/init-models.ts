import type { Sequelize } from 'sequelize';
import { announcement_attachment as _announcement_attachment } from './announcement_attachment';
import type {
  announcement_attachmentAttributes,
  announcement_attachmentCreationAttributes,
} from './announcement_attachment';
import { announcement as _announcement } from './announcement';
import type { announcementAttributes, announcementCreationAttributes } from './announcement';
import { asset_image as _asset_image } from './asset_image';
import type { asset_imageAttributes, asset_imageCreationAttributes } from './asset_image';
import { asset_user_information as _asset_user_information } from './asset_user_information';
import type {
  asset_user_informationAttributes,
  asset_user_informationCreationAttributes,
} from './asset_user_information';
import { assets_information as _assets_information } from './assets_information';
import type {
  assets_informationAttributes,
  assets_informationCreationAttributes,
} from './assets_information';
import { employee_address as _employee_address } from './employee_address';
import type {
  employee_addressAttributes,
  employee_addressCreationAttributes,
} from './employee_address';
import { employee_allowance as _employee_allowance } from './employee_allowance';
import type {
  employee_allowanceAttributes,
  employee_allowanceCreationAttributes,
} from './employee_allowance';
import { employee_bank_detail as _employee_bank_detail } from './employee_bank_detail';
import type {
  employee_bank_detailAttributes,
  employee_bank_detailCreationAttributes,
} from './employee_bank_detail';
import { employee_document as _employee_document } from './employee_document';
import type {
  employee_documentAttributes,
  employee_documentCreationAttributes,
} from './employee_document';
import { employee_information as _employee_information } from './employee_information';
import type {
  employee_informationAttributes,
  employee_informationCreationAttributes,
} from './employee_information';
import { employee_role_mapping as _employee_role_mapping } from './employee_role_mapping';
import type {
  employee_role_mappingAttributes,
  employee_role_mappingCreationAttributes,
} from './employee_role_mapping';
import { employee_salary_information as _employee_salary_information } from './employee_salary_information';
import type {
  employee_salary_informationAttributes,
  employee_salary_informationCreationAttributes,
} from './employee_salary_information';
import { employee_work_detail as _employee_work_detail } from './employee_work_detail';
import type {
  employee_work_detailAttributes,
  employee_work_detailCreationAttributes,
} from './employee_work_detail';
import { master_department as _master_department } from './master_department';
import type {
  master_departmentAttributes,
  master_departmentCreationAttributes,
} from './master_department';
import { master_designation as _master_designation } from './master_designation';
import type {
  master_designationAttributes,
  master_designationCreationAttributes,
} from './master_designation';
import { master_gender as _master_gender } from './master_gender';
import type { master_genderAttributes, master_genderCreationAttributes } from './master_gender';
import { master_user_role as _master_user_role } from './master_user_role';
import type {
  master_user_roleAttributes,
  master_user_roleCreationAttributes,
} from './master_user_role';
import { master_user_status as _master_user_status } from './master_user_status';
import type {
  master_user_statusAttributes,
  master_user_statusCreationAttributes,
} from './master_user_status';
import { project as _project } from './project';
import type { projectAttributes, projectCreationAttributes } from './project';
import { user as _user } from './user';
import type { userAttributes, userCreationAttributes } from './user';
import { workspace_department as _workspace_department } from './workspace_department';
import type {
  workspace_departmentAttributes,
  workspace_departmentCreationAttributes,
} from './workspace_department';
import { workspace_designation as _workspace_designation } from './workspace_designation';
import type {
  workspace_designationAttributes,
  workspace_designationCreationAttributes,
} from './workspace_designation';
import { workspace_shift as _workspace_shift } from './workspace_shift';
import type {
  workspace_shiftAttributes,
  workspace_shiftCreationAttributes,
} from './workspace_shift';
import { workspace as _workspace } from './workspace';
import type { workspaceAttributes, workspaceCreationAttributes } from './workspace';

export {
  _announcement_attachment as announcement_attachment,
  _announcement as announcement,
  _asset_image as asset_image,
  _asset_user_information as asset_user_information,
  _assets_information as assets_information,
  _employee_address as employee_address,
  _employee_allowance as employee_allowance,
  _employee_bank_detail as employee_bank_detail,
  _employee_document as employee_document,
  _employee_information as employee_information,
  _employee_role_mapping as employee_role_mapping,
  _employee_salary_information as employee_salary_information,
  _employee_work_detail as employee_work_detail,
  _master_department as master_department,
  _master_designation as master_designation,
  _master_gender as master_gender,
  _master_user_role as master_user_role,
  _master_user_status as master_user_status,
  _project as project,
  _user as user,
  _workspace_department as workspace_department,
  _workspace_designation as workspace_designation,
  _workspace_shift as workspace_shift,
  _workspace as workspace,
};

export type {
  announcement_attachmentAttributes,
  announcement_attachmentCreationAttributes,
  announcementAttributes,
  announcementCreationAttributes,
  asset_imageAttributes,
  asset_imageCreationAttributes,
  asset_user_informationAttributes,
  asset_user_informationCreationAttributes,
  assets_informationAttributes,
  assets_informationCreationAttributes,
  employee_addressAttributes,
  employee_addressCreationAttributes,
  employee_allowanceAttributes,
  employee_allowanceCreationAttributes,
  employee_bank_detailAttributes,
  employee_bank_detailCreationAttributes,
  employee_documentAttributes,
  employee_documentCreationAttributes,
  employee_informationAttributes,
  employee_informationCreationAttributes,
  employee_role_mappingAttributes,
  employee_role_mappingCreationAttributes,
  employee_salary_informationAttributes,
  employee_salary_informationCreationAttributes,
  employee_work_detailAttributes,
  employee_work_detailCreationAttributes,
  master_departmentAttributes,
  master_departmentCreationAttributes,
  master_designationAttributes,
  master_designationCreationAttributes,
  master_genderAttributes,
  master_genderCreationAttributes,
  master_user_roleAttributes,
  master_user_roleCreationAttributes,
  master_user_statusAttributes,
  master_user_statusCreationAttributes,
  projectAttributes,
  projectCreationAttributes,
  userAttributes,
  userCreationAttributes,
  workspace_departmentAttributes,
  workspace_departmentCreationAttributes,
  workspace_designationAttributes,
  workspace_designationCreationAttributes,
  workspace_shiftAttributes,
  workspace_shiftCreationAttributes,
  workspaceAttributes,
  workspaceCreationAttributes,
};

export function initModels(sequelize: Sequelize) {
  const announcement_attachment = _announcement_attachment.initModel(sequelize);
  const announcement = _announcement.initModel(sequelize);
  const asset_image = _asset_image.initModel(sequelize);
  const asset_user_information = _asset_user_information.initModel(sequelize);
  const assets_information = _assets_information.initModel(sequelize);
  const employee_address = _employee_address.initModel(sequelize);
  const employee_allowance = _employee_allowance.initModel(sequelize);
  const employee_bank_detail = _employee_bank_detail.initModel(sequelize);
  const employee_document = _employee_document.initModel(sequelize);
  const employee_information = _employee_information.initModel(sequelize);
  const employee_role_mapping = _employee_role_mapping.initModel(sequelize);
  const employee_salary_information = _employee_salary_information.initModel(sequelize);
  const employee_work_detail = _employee_work_detail.initModel(sequelize);
  const master_department = _master_department.initModel(sequelize);
  const master_designation = _master_designation.initModel(sequelize);
  const master_gender = _master_gender.initModel(sequelize);
  const master_user_role = _master_user_role.initModel(sequelize);
  const master_user_status = _master_user_status.initModel(sequelize);
  const project = _project.initModel(sequelize);
  const user = _user.initModel(sequelize);
  const workspace_department = _workspace_department.initModel(sequelize);
  const workspace_designation = _workspace_designation.initModel(sequelize);
  const workspace_shift = _workspace_shift.initModel(sequelize);
  const workspace = _workspace.initModel(sequelize);

  user.belongsTo(master_user_role, { as: 'role_master_user_role', foreignKey: 'role' });
  master_user_role.hasMany(user, { as: 'users', foreignKey: 'role' });
  user.belongsTo(master_user_status, { as: 'status_master_user_status', foreignKey: 'status' });
  master_user_status.hasMany(user, { as: 'users', foreignKey: 'status' });
  user.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(user, { as: 'users', foreignKey: 'created_by' });
  user.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(user, { as: 'updated_by_users', foreignKey: 'updated_by' });
  announcement_attachment.belongsTo(announcement, {
    as: 'announcement',
    foreignKey: 'announcement_id',
  });
  announcement.hasMany(announcement_attachment, {
    as: 'announcement_attachments',
    foreignKey: 'announcement_id',
  });
  asset_image.belongsTo(assets_information, { as: 'asset', foreignKey: 'asset_id' });
  assets_information.hasMany(asset_image, { as: 'asset_images', foreignKey: 'asset_id' });
  asset_user_information.belongsTo(assets_information, { as: 'asset', foreignKey: 'asset_id' });
  assets_information.hasMany(asset_user_information, {
    as: 'asset_user_informations',
    foreignKey: 'asset_id',
  });
  asset_user_information.belongsTo(employee_information, {
    as: 'assigned_to_employee_information',
    foreignKey: 'assigned_to',
  });
  employee_information.hasMany(asset_user_information, {
    as: 'asset_user_informations',
    foreignKey: 'assigned_to',
  });
  asset_user_information.belongsTo(employee_information, {
    as: 'maintained_by_employee_information',
    foreignKey: 'maintained_by',
  });
  employee_information.hasMany(asset_user_information, {
    as: 'maintained_by_asset_user_informations',
    foreignKey: 'maintained_by',
  });
  employee_address.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_address, {
    as: 'employee_addresses',
    foreignKey: 'emp_id',
  });
  employee_allowance.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_allowance, {
    as: 'employee_allowances',
    foreignKey: 'emp_id',
  });
  employee_bank_detail.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_bank_detail, {
    as: 'employee_bank_details',
    foreignKey: 'emp_id',
  });
  employee_document.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_document, {
    as: 'employee_documents',
    foreignKey: 'emp_id',
  });
  employee_role_mapping.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_role_mapping, {
    as: 'employee_role_mappings',
    foreignKey: 'emp_id',
  });
  employee_salary_information.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_salary_information, {
    as: 'employee_salary_informations',
    foreignKey: 'emp_id',
  });
  employee_work_detail.belongsTo(employee_information, { as: 'emp', foreignKey: 'emp_id' });
  employee_information.hasMany(employee_work_detail, {
    as: 'employee_work_details',
    foreignKey: 'emp_id',
  });
  employee_work_detail.belongsTo(master_department, {
    as: 'department_master_department',
    foreignKey: 'department',
  });
  master_department.hasMany(employee_work_detail, {
    as: 'employee_work_details',
    foreignKey: 'department',
  });
  workspace_department.belongsTo(master_department, {
    as: 'department',
    foreignKey: 'department_id',
  });
  master_department.hasMany(workspace_department, {
    as: 'workspace_departments',
    foreignKey: 'department_id',
  });
  employee_work_detail.belongsTo(master_designation, {
    as: 'designation_master_designation',
    foreignKey: 'designation',
  });
  master_designation.hasMany(employee_work_detail, {
    as: 'employee_work_details',
    foreignKey: 'designation',
  });
  workspace_designation.belongsTo(master_designation, {
    as: 'designation',
    foreignKey: 'designation_id',
  });
  master_designation.hasMany(workspace_designation, {
    as: 'workspace_designations',
    foreignKey: 'designation_id',
  });
  employee_information.belongsTo(master_gender, {
    as: 'gender_master_gender',
    foreignKey: 'gender',
  });
  master_gender.hasMany(employee_information, {
    as: 'employee_informations',
    foreignKey: 'gender',
  });
  employee_role_mapping.belongsTo(master_user_role, { as: 'role', foreignKey: 'role_id' });
  master_user_role.hasMany(employee_role_mapping, {
    as: 'employee_role_mappings',
    foreignKey: 'role_id',
  });
  announcement_attachment.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(announcement_attachment, {
    as: 'announcement_attachments',
    foreignKey: 'created_by',
  });
  announcement_attachment.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(announcement_attachment, {
    as: 'deleted_by_announcement_attachments',
    foreignKey: 'deleted_by',
  });
  announcement_attachment.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(announcement_attachment, {
    as: 'updated_by_announcement_attachments',
    foreignKey: 'updated_by',
  });
  announcement.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(announcement, { as: 'announcements', foreignKey: 'created_by' });
  announcement.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(announcement, { as: 'deleted_by_announcements', foreignKey: 'deleted_by' });
  announcement.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(announcement, { as: 'updated_by_announcements', foreignKey: 'updated_by' });
  asset_image.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(asset_image, { as: 'asset_images', foreignKey: 'created_by' });
  asset_image.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(asset_image, { as: 'deleted_by_asset_images', foreignKey: 'deleted_by' });
  asset_image.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(asset_image, { as: 'updated_by_asset_images', foreignKey: 'updated_by' });
  asset_user_information.belongsTo(user, { as: 'assigned_by_user', foreignKey: 'assigned_by' });
  user.hasMany(asset_user_information, {
    as: 'asset_user_informations',
    foreignKey: 'assigned_by',
  });
  asset_user_information.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(asset_user_information, {
    as: 'created_by_asset_user_informations',
    foreignKey: 'created_by',
  });
  asset_user_information.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(asset_user_information, {
    as: 'deleted_by_asset_user_informations',
    foreignKey: 'deleted_by',
  });
  asset_user_information.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(asset_user_information, {
    as: 'updated_by_asset_user_informations',
    foreignKey: 'updated_by',
  });
  assets_information.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(assets_information, { as: 'assets_informations', foreignKey: 'created_by' });
  assets_information.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(assets_information, {
    as: 'deleted_by_assets_informations',
    foreignKey: 'deleted_by',
  });
  assets_information.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(assets_information, {
    as: 'updated_by_assets_informations',
    foreignKey: 'updated_by',
  });
  employee_address.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_address, { as: 'employee_addresses', foreignKey: 'created_by' });
  employee_address.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_address, { as: 'deleted_by_employee_addresses', foreignKey: 'deleted_by' });
  employee_address.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_address, { as: 'updated_by_employee_addresses', foreignKey: 'updated_by' });
  employee_allowance.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_allowance, { as: 'employee_allowances', foreignKey: 'created_by' });
  employee_allowance.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_allowance, {
    as: 'deleted_by_employee_allowances',
    foreignKey: 'deleted_by',
  });
  employee_allowance.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_allowance, {
    as: 'updated_by_employee_allowances',
    foreignKey: 'updated_by',
  });
  employee_bank_detail.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_bank_detail, { as: 'employee_bank_details', foreignKey: 'created_by' });
  employee_bank_detail.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_bank_detail, {
    as: 'deleted_by_employee_bank_details',
    foreignKey: 'deleted_by',
  });
  employee_bank_detail.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_bank_detail, {
    as: 'updated_by_employee_bank_details',
    foreignKey: 'updated_by',
  });
  employee_document.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_document, { as: 'employee_documents', foreignKey: 'created_by' });
  employee_document.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_document, {
    as: 'deleted_by_employee_documents',
    foreignKey: 'deleted_by',
  });
  employee_document.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_document, {
    as: 'updated_by_employee_documents',
    foreignKey: 'updated_by',
  });
  employee_information.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_information, { as: 'employee_informations', foreignKey: 'created_by' });
  employee_information.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_information, {
    as: 'deleted_by_employee_informations',
    foreignKey: 'deleted_by',
  });
  employee_information.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_information, {
    as: 'updated_by_employee_informations',
    foreignKey: 'updated_by',
  });
  employee_information.belongsTo(user, { as: 'user', foreignKey: 'user_id' });
  user.hasMany(employee_information, { as: 'user_employee_informations', foreignKey: 'user_id' });
  employee_role_mapping.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_role_mapping, { as: 'employee_role_mappings', foreignKey: 'created_by' });
  employee_role_mapping.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_role_mapping, {
    as: 'deleted_by_employee_role_mappings',
    foreignKey: 'deleted_by',
  });
  employee_role_mapping.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_role_mapping, {
    as: 'updated_by_employee_role_mappings',
    foreignKey: 'updated_by',
  });
  employee_salary_information.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_salary_information, {
    as: 'employee_salary_informations',
    foreignKey: 'created_by',
  });
  employee_salary_information.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_salary_information, {
    as: 'deleted_by_employee_salary_informations',
    foreignKey: 'deleted_by',
  });
  employee_salary_information.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_salary_information, {
    as: 'updated_by_employee_salary_informations',
    foreignKey: 'updated_by',
  });
  employee_work_detail.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_work_detail, { as: 'employee_work_details', foreignKey: 'created_by' });
  employee_work_detail.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_work_detail, {
    as: 'deleted_by_employee_work_details',
    foreignKey: 'deleted_by',
  });
  employee_work_detail.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_work_detail, {
    as: 'updated_by_employee_work_details',
    foreignKey: 'updated_by',
  });
  project.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project, { as: 'projects', foreignKey: 'created_by' });
  project.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project, { as: 'deleted_by_projects', foreignKey: 'deleted_by' });
  project.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project, { as: 'updated_by_projects', foreignKey: 'updated_by' });
  workspace_department.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(workspace_department, { as: 'workspace_departments', foreignKey: 'created_by' });
  workspace_department.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(workspace_department, {
    as: 'deleted_by_workspace_departments',
    foreignKey: 'deleted_by',
  });
  workspace_department.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(workspace_department, {
    as: 'updated_by_workspace_departments',
    foreignKey: 'updated_by',
  });
  workspace_designation.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(workspace_designation, { as: 'workspace_designations', foreignKey: 'created_by' });
  workspace_designation.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(workspace_designation, {
    as: 'deleted_by_workspace_designations',
    foreignKey: 'deleted_by',
  });
  workspace_designation.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(workspace_designation, {
    as: 'updated_by_workspace_designations',
    foreignKey: 'updated_by',
  });
  workspace_shift.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(workspace_shift, { as: 'workspace_shifts', foreignKey: 'created_by' });
  workspace_shift.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(workspace_shift, { as: 'deleted_by_workspace_shifts', foreignKey: 'deleted_by' });
  workspace_shift.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(workspace_shift, { as: 'updated_by_workspace_shifts', foreignKey: 'updated_by' });
  workspace.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(workspace, { as: 'workspaces', foreignKey: 'created_by' });
  workspace.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(workspace, { as: 'deleted_by_workspaces', foreignKey: 'deleted_by' });
  workspace.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(workspace, { as: 'updated_by_workspaces', foreignKey: 'updated_by' });
  employee_work_detail.belongsTo(workspace_shift, {
    as: 'shift_workspace_shift',
    foreignKey: 'shift',
  });
  workspace_shift.hasMany(employee_work_detail, {
    as: 'employee_work_details',
    foreignKey: 'shift',
  });
  announcement.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(announcement, { as: 'announcements', foreignKey: 'workspace_id' });
  assets_information.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(assets_information, { as: 'assets_informations', foreignKey: 'workspace_id' });
  employee_information.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(employee_information, {
    as: 'employee_informations',
    foreignKey: 'workspace_id',
  });
  project.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(project, { as: 'projects', foreignKey: 'workspace_id' });
  workspace_department.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(workspace_department, {
    as: 'workspace_departments',
    foreignKey: 'workspace_id',
  });
  workspace_designation.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(workspace_designation, {
    as: 'workspace_designations',
    foreignKey: 'workspace_id',
  });

  return {
    announcement_attachment: announcement_attachment,
    announcement: announcement,
    asset_image: asset_image,
    asset_user_information: asset_user_information,
    assets_information: assets_information,
    employee_address: employee_address,
    employee_allowance: employee_allowance,
    employee_bank_detail: employee_bank_detail,
    employee_document: employee_document,
    employee_information: employee_information,
    employee_role_mapping: employee_role_mapping,
    employee_salary_information: employee_salary_information,
    employee_work_detail: employee_work_detail,
    master_department: master_department,
    master_designation: master_designation,
    master_gender: master_gender,
    master_user_role: master_user_role,
    master_user_status: master_user_status,
    project: project,
    user: user,
    workspace_department: workspace_department,
    workspace_designation: workspace_designation,
    workspace_shift: workspace_shift,
    workspace: workspace,
  };
}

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
import { employee_reporting as _employee_reporting } from './employee_reporting';
import type {
  employee_reportingAttributes,
  employee_reportingCreationAttributes,
} from './employee_reporting';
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
import { master_currency as _master_currency } from './master_currency';
import type {
  master_currencyAttributes,
  master_currencyCreationAttributes,
} from './master_currency';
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
import { master_project_priority as _master_project_priority } from './master_project_priority';
import type {
  master_project_priorityAttributes,
  master_project_priorityCreationAttributes,
} from './master_project_priority';
import { master_project_status as _master_project_status } from './master_project_status';
import type {
  master_project_statusAttributes,
  master_project_statusCreationAttributes,
} from './master_project_status';
import { master_task_status as _master_task_status } from './master_task_status';
import type {
  master_task_statusAttributes,
  master_task_statusCreationAttributes,
} from './master_task_status';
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
import { org_unit_employee as _org_unit_employee } from './org_unit_employee';
import type {
  org_unit_employeeAttributes,
  org_unit_employeeCreationAttributes,
} from './org_unit_employee';
import { org_unit_head as _org_unit_head } from './org_unit_head';
import type { org_unit_headAttributes, org_unit_headCreationAttributes } from './org_unit_head';
import { org_unit as _org_unit } from './org_unit';
import type { org_unitAttributes, org_unitCreationAttributes } from './org_unit';
import { project_manager as _project_manager } from './project_manager';
import type {
  project_managerAttributes,
  project_managerCreationAttributes,
} from './project_manager';
import { project_note as _project_note } from './project_note';
import type { project_noteAttributes, project_noteCreationAttributes } from './project_note';
import { project_task as _project_task } from './project_task';
import type { project_taskAttributes, project_taskCreationAttributes } from './project_task';
import { project_team_head as _project_team_head } from './project_team_head';
import type {
  project_team_headAttributes,
  project_team_headCreationAttributes,
} from './project_team_head';
import { project_team_member as _project_team_member } from './project_team_member';
import type {
  project_team_memberAttributes,
  project_team_memberCreationAttributes,
} from './project_team_member';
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
  _employee_reporting as employee_reporting,
  _employee_role_mapping as employee_role_mapping,
  _employee_salary_information as employee_salary_information,
  _employee_work_detail as employee_work_detail,
  _master_currency as master_currency,
  _master_department as master_department,
  _master_designation as master_designation,
  _master_gender as master_gender,
  _master_project_priority as master_project_priority,
  _master_project_status as master_project_status,
  _master_task_status as master_task_status,
  _master_user_role as master_user_role,
  _master_user_status as master_user_status,
  _org_unit_employee as org_unit_employee,
  _org_unit_head as org_unit_head,
  _org_unit as org_unit,
  _project_manager as project_manager,
  _project_note as project_note,
  _project_task as project_task,
  _project_team_head as project_team_head,
  _project_team_member as project_team_member,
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
  employee_reportingAttributes,
  employee_reportingCreationAttributes,
  employee_role_mappingAttributes,
  employee_role_mappingCreationAttributes,
  employee_salary_informationAttributes,
  employee_salary_informationCreationAttributes,
  employee_work_detailAttributes,
  employee_work_detailCreationAttributes,
  master_currencyAttributes,
  master_currencyCreationAttributes,
  master_departmentAttributes,
  master_departmentCreationAttributes,
  master_designationAttributes,
  master_designationCreationAttributes,
  master_genderAttributes,
  master_genderCreationAttributes,
  master_project_priorityAttributes,
  master_project_priorityCreationAttributes,
  master_project_statusAttributes,
  master_project_statusCreationAttributes,
  master_task_statusAttributes,
  master_task_statusCreationAttributes,
  master_user_roleAttributes,
  master_user_roleCreationAttributes,
  master_user_statusAttributes,
  master_user_statusCreationAttributes,
  org_unit_employeeAttributes,
  org_unit_employeeCreationAttributes,
  org_unit_headAttributes,
  org_unit_headCreationAttributes,
  org_unitAttributes,
  org_unitCreationAttributes,
  project_managerAttributes,
  project_managerCreationAttributes,
  project_noteAttributes,
  project_noteCreationAttributes,
  project_taskAttributes,
  project_taskCreationAttributes,
  project_team_headAttributes,
  project_team_headCreationAttributes,
  project_team_memberAttributes,
  project_team_memberCreationAttributes,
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
  const employee_reporting = _employee_reporting.initModel(sequelize);
  const employee_role_mapping = _employee_role_mapping.initModel(sequelize);
  const employee_salary_information = _employee_salary_information.initModel(sequelize);
  const employee_work_detail = _employee_work_detail.initModel(sequelize);
  const master_currency = _master_currency.initModel(sequelize);
  const master_department = _master_department.initModel(sequelize);
  const master_designation = _master_designation.initModel(sequelize);
  const master_gender = _master_gender.initModel(sequelize);
  const master_project_priority = _master_project_priority.initModel(sequelize);
  const master_project_status = _master_project_status.initModel(sequelize);
  const master_task_status = _master_task_status.initModel(sequelize);
  const master_user_role = _master_user_role.initModel(sequelize);
  const master_user_status = _master_user_status.initModel(sequelize);
  const org_unit_employee = _org_unit_employee.initModel(sequelize);
  const org_unit_head = _org_unit_head.initModel(sequelize);
  const org_unit = _org_unit.initModel(sequelize);
  const project_manager = _project_manager.initModel(sequelize);
  const project_note = _project_note.initModel(sequelize);
  const project_task = _project_task.initModel(sequelize);
  const project_team_head = _project_team_head.initModel(sequelize);
  const project_team_member = _project_team_member.initModel(sequelize);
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
  employee_reporting.belongsTo(employee_information, { as: 'employee', foreignKey: 'employee_id' });
  employee_information.hasMany(employee_reporting, {
    as: 'employee_reportings',
    foreignKey: 'employee_id',
  });
  employee_reporting.belongsTo(employee_information, { as: 'manager', foreignKey: 'manager_id' });
  employee_information.hasMany(employee_reporting, {
    as: 'manager_employee_reportings',
    foreignKey: 'manager_id',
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
  org_unit_employee.belongsTo(employee_information, { as: 'employee', foreignKey: 'employee_id' });
  employee_information.hasMany(org_unit_employee, {
    as: 'org_unit_employees',
    foreignKey: 'employee_id',
  });
  org_unit_head.belongsTo(employee_information, { as: 'employee', foreignKey: 'employee_id' });
  employee_information.hasMany(org_unit_head, { as: 'org_unit_heads', foreignKey: 'employee_id' });
  project_manager.belongsTo(employee_information, { as: 'employee', foreignKey: 'employee_id' });
  employee_information.hasMany(project_manager, {
    as: 'project_managers',
    foreignKey: 'employee_id',
  });
  project_task.belongsTo(employee_information, {
    as: 'assigned_to_employee_information',
    foreignKey: 'assigned_to',
  });
  employee_information.hasMany(project_task, { as: 'project_tasks', foreignKey: 'assigned_to' });
  project_team_head.belongsTo(employee_information, { as: 'employee', foreignKey: 'employee_id' });
  employee_information.hasMany(project_team_head, {
    as: 'project_team_heads',
    foreignKey: 'employee_id',
  });
  project_team_member.belongsTo(employee_information, {
    as: 'employee',
    foreignKey: 'employee_id',
  });
  employee_information.hasMany(project_team_member, {
    as: 'project_team_members',
    foreignKey: 'employee_id',
  });
  project.belongsTo(master_currency, {
    as: 'price_type_master_currency',
    foreignKey: 'price_type_id',
  });
  master_currency.hasMany(project, { as: 'projects', foreignKey: 'price_type_id' });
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
  project_task.belongsTo(master_project_priority, { as: 'priority', foreignKey: 'priority_id' });
  master_project_priority.hasMany(project_task, { as: 'project_tasks', foreignKey: 'priority_id' });
  project.belongsTo(master_project_priority, {
    as: 'priority_master_priority',
    foreignKey: 'priority_id',
  });
  master_project_priority.hasMany(project, { as: 'projects', foreignKey: 'priority_id' });
  project.belongsTo(master_project_status, { as: 'status_master_status', foreignKey: 'status_id' });
  master_project_status.hasMany(project, { as: 'projects', foreignKey: 'status_id' });
  project_task.belongsTo(master_task_status, { as: 'status', foreignKey: 'status_id' });
  master_task_status.hasMany(project_task, { as: 'project_tasks', foreignKey: 'status_id' });
  employee_role_mapping.belongsTo(master_user_role, { as: 'role', foreignKey: 'role_id' });
  master_user_role.hasMany(employee_role_mapping, {
    as: 'employee_role_mappings',
    foreignKey: 'role_id',
  });
  org_unit_employee.belongsTo(org_unit, { as: 'org_unit', foreignKey: 'org_unit_id' });
  org_unit.hasMany(org_unit_employee, { as: 'org_unit_employees', foreignKey: 'org_unit_id' });
  org_unit_head.belongsTo(org_unit, { as: 'org_unit', foreignKey: 'org_unit_id' });
  org_unit.hasMany(org_unit_head, { as: 'org_unit_heads', foreignKey: 'org_unit_id' });
  org_unit.belongsTo(org_unit, { as: 'parent_org_unit', foreignKey: 'parent_org_unit_id' });
  org_unit.hasMany(org_unit, { as: 'org_units', foreignKey: 'parent_org_unit_id' });
  project_manager.belongsTo(project, { as: 'project', foreignKey: 'project_id' });
  project.hasMany(project_manager, { as: 'project_managers', foreignKey: 'project_id' });
  project_note.belongsTo(project, { as: 'project', foreignKey: 'project_id' });
  project.hasMany(project_note, { as: 'project_notes', foreignKey: 'project_id' });
  project_task.belongsTo(project, { as: 'project', foreignKey: 'project_id' });
  project.hasMany(project_task, { as: 'project_tasks', foreignKey: 'project_id' });
  project_team_head.belongsTo(project, { as: 'project', foreignKey: 'project_id' });
  project.hasMany(project_team_head, { as: 'project_team_heads', foreignKey: 'project_id' });
  project_team_member.belongsTo(project, { as: 'project', foreignKey: 'project_id' });
  project.hasMany(project_team_member, { as: 'project_team_members', foreignKey: 'project_id' });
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
  employee_reporting.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(employee_reporting, { as: 'employee_reportings', foreignKey: 'created_by' });
  employee_reporting.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(employee_reporting, {
    as: 'deleted_by_employee_reportings',
    foreignKey: 'deleted_by',
  });
  employee_reporting.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(employee_reporting, {
    as: 'updated_by_employee_reportings',
    foreignKey: 'updated_by',
  });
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
  org_unit_employee.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(org_unit_employee, { as: 'org_unit_employees', foreignKey: 'created_by' });
  org_unit_employee.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(org_unit_employee, {
    as: 'deleted_by_org_unit_employees',
    foreignKey: 'deleted_by',
  });
  org_unit_employee.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(org_unit_employee, {
    as: 'updated_by_org_unit_employees',
    foreignKey: 'updated_by',
  });
  org_unit_head.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(org_unit_head, { as: 'org_unit_heads', foreignKey: 'created_by' });
  org_unit_head.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(org_unit_head, { as: 'deleted_by_org_unit_heads', foreignKey: 'deleted_by' });
  org_unit_head.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(org_unit_head, { as: 'updated_by_org_unit_heads', foreignKey: 'updated_by' });
  org_unit.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(org_unit, { as: 'org_units', foreignKey: 'created_by' });
  org_unit.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(org_unit, { as: 'deleted_by_org_units', foreignKey: 'deleted_by' });
  org_unit.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(org_unit, { as: 'updated_by_org_units', foreignKey: 'updated_by' });
  project_manager.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project_manager, { as: 'project_managers', foreignKey: 'created_by' });
  project_manager.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project_manager, { as: 'deleted_by_project_managers', foreignKey: 'deleted_by' });
  project_manager.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project_manager, { as: 'updated_by_project_managers', foreignKey: 'updated_by' });
  project_note.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project_note, { as: 'project_notes', foreignKey: 'created_by' });
  project_note.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project_note, { as: 'deleted_by_project_notes', foreignKey: 'deleted_by' });
  project_note.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project_note, { as: 'updated_by_project_notes', foreignKey: 'updated_by' });
  project_task.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project_task, { as: 'project_tasks', foreignKey: 'created_by' });
  project_task.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project_task, { as: 'deleted_by_project_tasks', foreignKey: 'deleted_by' });
  project_task.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project_task, { as: 'updated_by_project_tasks', foreignKey: 'updated_by' });
  project_team_head.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project_team_head, { as: 'project_team_heads', foreignKey: 'created_by' });
  project_team_head.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project_team_head, {
    as: 'deleted_by_project_team_heads',
    foreignKey: 'deleted_by',
  });
  project_team_head.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project_team_head, {
    as: 'updated_by_project_team_heads',
    foreignKey: 'updated_by',
  });
  project_team_member.belongsTo(user, { as: 'created_by_user', foreignKey: 'created_by' });
  user.hasMany(project_team_member, { as: 'project_team_members', foreignKey: 'created_by' });
  project_team_member.belongsTo(user, { as: 'deleted_by_user', foreignKey: 'deleted_by' });
  user.hasMany(project_team_member, {
    as: 'deleted_by_project_team_members',
    foreignKey: 'deleted_by',
  });
  project_team_member.belongsTo(user, { as: 'updated_by_user', foreignKey: 'updated_by' });
  user.hasMany(project_team_member, {
    as: 'updated_by_project_team_members',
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
  employee_reporting.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(employee_reporting, { as: 'employee_reportings', foreignKey: 'workspace_id' });
  org_unit_employee.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(org_unit_employee, { as: 'org_unit_employees', foreignKey: 'workspace_id' });
  org_unit_head.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(org_unit_head, { as: 'org_unit_heads', foreignKey: 'workspace_id' });
  org_unit.belongsTo(workspace, { as: 'workspace', foreignKey: 'workspace_id' });
  workspace.hasMany(org_unit, { as: 'org_units', foreignKey: 'workspace_id' });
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
    employee_reporting: employee_reporting,
    employee_role_mapping: employee_role_mapping,
    employee_salary_information: employee_salary_information,
    employee_work_detail: employee_work_detail,
    master_currency: master_currency,
    master_department: master_department,
    master_designation: master_designation,
    master_gender: master_gender,
    master_project_priority: master_project_priority,
    master_project_status: master_project_status,
    master_task_status: master_task_status,
    master_user_role: master_user_role,
    master_user_status: master_user_status,
    org_unit_employee: org_unit_employee,
    org_unit_head: org_unit_head,
    org_unit: org_unit,
    project_manager: project_manager,
    project_note: project_note,
    project_task: project_task,
    project_team_head: project_team_head,
    project_team_member: project_team_member,
    project: project,
    user: user,
    workspace_department: workspace_department,
    workspace_designation: workspace_designation,
    workspace_shift: workspace_shift,
    workspace: workspace,
  };
}

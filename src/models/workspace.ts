import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { announcement, announcementId } from './announcement';
import type { assets_information, assets_informationId } from './assets_information';
import type { employee_information, employee_informationId } from './employee_information';
import type { employee_reporting, employee_reportingId } from './employee_reporting';
import type { org_unit_employee, org_unit_employeeId } from './org_unit_employee';
import type { org_unit_head, org_unit_headId } from './org_unit_head';
import type { org_unit, org_unitId } from './org_unit';
import type { project, projectId } from './project';
import type { user, userId } from './user';
import type { workspace_department, workspace_departmentId } from './workspace_department';
import type { workspace_designation, workspace_designationId } from './workspace_designation';

export interface workspaceAttributes {
  id: string;
  workspace_name?: string;
  workspace_logo?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type workspacePk = 'id';
export type workspaceId = workspace[workspacePk];
export type workspaceOptionalAttributes =
  | 'workspace_name'
  | 'workspace_logo'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type workspaceCreationAttributes = Optional<
  workspaceAttributes,
  workspaceOptionalAttributes
>;

export class workspace
  extends Model<workspaceAttributes, workspaceCreationAttributes>
  implements workspaceAttributes
{
  id!: string;
  workspace_name?: string;
  workspace_logo?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // workspace belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // workspace belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // workspace belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // workspace hasMany announcement via workspace_id
  announcements!: announcement[];
  getAnnouncements!: Sequelize.HasManyGetAssociationsMixin<announcement>;
  setAnnouncements!: Sequelize.HasManySetAssociationsMixin<announcement, announcementId>;
  addAnnouncement!: Sequelize.HasManyAddAssociationMixin<announcement, announcementId>;
  addAnnouncements!: Sequelize.HasManyAddAssociationsMixin<announcement, announcementId>;
  createAnnouncement!: Sequelize.HasManyCreateAssociationMixin<announcement>;
  removeAnnouncement!: Sequelize.HasManyRemoveAssociationMixin<announcement, announcementId>;
  removeAnnouncements!: Sequelize.HasManyRemoveAssociationsMixin<announcement, announcementId>;
  hasAnnouncement!: Sequelize.HasManyHasAssociationMixin<announcement, announcementId>;
  hasAnnouncements!: Sequelize.HasManyHasAssociationsMixin<announcement, announcementId>;
  countAnnouncements!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany assets_information via workspace_id
  assets_informations!: assets_information[];
  getAssets_informations!: Sequelize.HasManyGetAssociationsMixin<assets_information>;
  setAssets_informations!: Sequelize.HasManySetAssociationsMixin<
    assets_information,
    assets_informationId
  >;
  addAssets_information!: Sequelize.HasManyAddAssociationMixin<
    assets_information,
    assets_informationId
  >;
  addAssets_informations!: Sequelize.HasManyAddAssociationsMixin<
    assets_information,
    assets_informationId
  >;
  createAssets_information!: Sequelize.HasManyCreateAssociationMixin<assets_information>;
  removeAssets_information!: Sequelize.HasManyRemoveAssociationMixin<
    assets_information,
    assets_informationId
  >;
  removeAssets_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    assets_information,
    assets_informationId
  >;
  hasAssets_information!: Sequelize.HasManyHasAssociationMixin<
    assets_information,
    assets_informationId
  >;
  hasAssets_informations!: Sequelize.HasManyHasAssociationsMixin<
    assets_information,
    assets_informationId
  >;
  countAssets_informations!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany employee_information via workspace_id
  employee_informations!: employee_information[];
  getEmployee_informations!: Sequelize.HasManyGetAssociationsMixin<employee_information>;
  setEmployee_informations!: Sequelize.HasManySetAssociationsMixin<
    employee_information,
    employee_informationId
  >;
  addEmployee_information!: Sequelize.HasManyAddAssociationMixin<
    employee_information,
    employee_informationId
  >;
  addEmployee_informations!: Sequelize.HasManyAddAssociationsMixin<
    employee_information,
    employee_informationId
  >;
  createEmployee_information!: Sequelize.HasManyCreateAssociationMixin<employee_information>;
  removeEmployee_information!: Sequelize.HasManyRemoveAssociationMixin<
    employee_information,
    employee_informationId
  >;
  removeEmployee_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_information,
    employee_informationId
  >;
  hasEmployee_information!: Sequelize.HasManyHasAssociationMixin<
    employee_information,
    employee_informationId
  >;
  hasEmployee_informations!: Sequelize.HasManyHasAssociationsMixin<
    employee_information,
    employee_informationId
  >;
  countEmployee_informations!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany employee_reporting via workspace_id
  employee_reportings!: employee_reporting[];
  getEmployee_reportings!: Sequelize.HasManyGetAssociationsMixin<employee_reporting>;
  setEmployee_reportings!: Sequelize.HasManySetAssociationsMixin<
    employee_reporting,
    employee_reportingId
  >;
  addEmployee_reporting!: Sequelize.HasManyAddAssociationMixin<
    employee_reporting,
    employee_reportingId
  >;
  addEmployee_reportings!: Sequelize.HasManyAddAssociationsMixin<
    employee_reporting,
    employee_reportingId
  >;
  createEmployee_reporting!: Sequelize.HasManyCreateAssociationMixin<employee_reporting>;
  removeEmployee_reporting!: Sequelize.HasManyRemoveAssociationMixin<
    employee_reporting,
    employee_reportingId
  >;
  removeEmployee_reportings!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_reporting,
    employee_reportingId
  >;
  hasEmployee_reporting!: Sequelize.HasManyHasAssociationMixin<
    employee_reporting,
    employee_reportingId
  >;
  hasEmployee_reportings!: Sequelize.HasManyHasAssociationsMixin<
    employee_reporting,
    employee_reportingId
  >;
  countEmployee_reportings!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany org_unit_employee via workspace_id
  org_unit_employees!: org_unit_employee[];
  getOrg_unit_employees!: Sequelize.HasManyGetAssociationsMixin<org_unit_employee>;
  setOrg_unit_employees!: Sequelize.HasManySetAssociationsMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  addOrg_unit_employee!: Sequelize.HasManyAddAssociationMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  addOrg_unit_employees!: Sequelize.HasManyAddAssociationsMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  createOrg_unit_employee!: Sequelize.HasManyCreateAssociationMixin<org_unit_employee>;
  removeOrg_unit_employee!: Sequelize.HasManyRemoveAssociationMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  removeOrg_unit_employees!: Sequelize.HasManyRemoveAssociationsMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  hasOrg_unit_employee!: Sequelize.HasManyHasAssociationMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  hasOrg_unit_employees!: Sequelize.HasManyHasAssociationsMixin<
    org_unit_employee,
    org_unit_employeeId
  >;
  countOrg_unit_employees!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany org_unit_head via workspace_id
  org_unit_heads!: org_unit_head[];
  getOrg_unit_heads!: Sequelize.HasManyGetAssociationsMixin<org_unit_head>;
  setOrg_unit_heads!: Sequelize.HasManySetAssociationsMixin<org_unit_head, org_unit_headId>;
  addOrg_unit_head!: Sequelize.HasManyAddAssociationMixin<org_unit_head, org_unit_headId>;
  addOrg_unit_heads!: Sequelize.HasManyAddAssociationsMixin<org_unit_head, org_unit_headId>;
  createOrg_unit_head!: Sequelize.HasManyCreateAssociationMixin<org_unit_head>;
  removeOrg_unit_head!: Sequelize.HasManyRemoveAssociationMixin<org_unit_head, org_unit_headId>;
  removeOrg_unit_heads!: Sequelize.HasManyRemoveAssociationsMixin<org_unit_head, org_unit_headId>;
  hasOrg_unit_head!: Sequelize.HasManyHasAssociationMixin<org_unit_head, org_unit_headId>;
  hasOrg_unit_heads!: Sequelize.HasManyHasAssociationsMixin<org_unit_head, org_unit_headId>;
  countOrg_unit_heads!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany org_unit via workspace_id
  org_units!: org_unit[];
  getOrg_units!: Sequelize.HasManyGetAssociationsMixin<org_unit>;
  setOrg_units!: Sequelize.HasManySetAssociationsMixin<org_unit, org_unitId>;
  addOrg_unit!: Sequelize.HasManyAddAssociationMixin<org_unit, org_unitId>;
  addOrg_units!: Sequelize.HasManyAddAssociationsMixin<org_unit, org_unitId>;
  createOrg_unit!: Sequelize.HasManyCreateAssociationMixin<org_unit>;
  removeOrg_unit!: Sequelize.HasManyRemoveAssociationMixin<org_unit, org_unitId>;
  removeOrg_units!: Sequelize.HasManyRemoveAssociationsMixin<org_unit, org_unitId>;
  hasOrg_unit!: Sequelize.HasManyHasAssociationMixin<org_unit, org_unitId>;
  hasOrg_units!: Sequelize.HasManyHasAssociationsMixin<org_unit, org_unitId>;
  countOrg_units!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany project via workspace_id
  projects!: project[];
  getProjects!: Sequelize.HasManyGetAssociationsMixin<project>;
  setProjects!: Sequelize.HasManySetAssociationsMixin<project, projectId>;
  addProject!: Sequelize.HasManyAddAssociationMixin<project, projectId>;
  addProjects!: Sequelize.HasManyAddAssociationsMixin<project, projectId>;
  createProject!: Sequelize.HasManyCreateAssociationMixin<project>;
  removeProject!: Sequelize.HasManyRemoveAssociationMixin<project, projectId>;
  removeProjects!: Sequelize.HasManyRemoveAssociationsMixin<project, projectId>;
  hasProject!: Sequelize.HasManyHasAssociationMixin<project, projectId>;
  hasProjects!: Sequelize.HasManyHasAssociationsMixin<project, projectId>;
  countProjects!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany workspace_department via workspace_id
  workspace_departments!: workspace_department[];
  getWorkspace_departments!: Sequelize.HasManyGetAssociationsMixin<workspace_department>;
  setWorkspace_departments!: Sequelize.HasManySetAssociationsMixin<
    workspace_department,
    workspace_departmentId
  >;
  addWorkspace_department!: Sequelize.HasManyAddAssociationMixin<
    workspace_department,
    workspace_departmentId
  >;
  addWorkspace_departments!: Sequelize.HasManyAddAssociationsMixin<
    workspace_department,
    workspace_departmentId
  >;
  createWorkspace_department!: Sequelize.HasManyCreateAssociationMixin<workspace_department>;
  removeWorkspace_department!: Sequelize.HasManyRemoveAssociationMixin<
    workspace_department,
    workspace_departmentId
  >;
  removeWorkspace_departments!: Sequelize.HasManyRemoveAssociationsMixin<
    workspace_department,
    workspace_departmentId
  >;
  hasWorkspace_department!: Sequelize.HasManyHasAssociationMixin<
    workspace_department,
    workspace_departmentId
  >;
  hasWorkspace_departments!: Sequelize.HasManyHasAssociationsMixin<
    workspace_department,
    workspace_departmentId
  >;
  countWorkspace_departments!: Sequelize.HasManyCountAssociationsMixin;
  // workspace hasMany workspace_designation via workspace_id
  workspace_designations!: workspace_designation[];
  getWorkspace_designations!: Sequelize.HasManyGetAssociationsMixin<workspace_designation>;
  setWorkspace_designations!: Sequelize.HasManySetAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  addWorkspace_designation!: Sequelize.HasManyAddAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  addWorkspace_designations!: Sequelize.HasManyAddAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  createWorkspace_designation!: Sequelize.HasManyCreateAssociationMixin<workspace_designation>;
  removeWorkspace_designation!: Sequelize.HasManyRemoveAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  removeWorkspace_designations!: Sequelize.HasManyRemoveAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  hasWorkspace_designation!: Sequelize.HasManyHasAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  hasWorkspace_designations!: Sequelize.HasManyHasAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  countWorkspace_designations!: Sequelize.HasManyCountAssociationsMixin;

  static initModel(sequelize: Sequelize.Sequelize): typeof workspace {
    return workspace.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        workspace_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        workspace_logo: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        created_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        deleted_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        deleted_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'workspaces',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'workspaces_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}

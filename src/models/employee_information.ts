import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { asset_user_information, asset_user_informationId } from './asset_user_information';
import type { employee_address, employee_addressId } from './employee_address';
import type { employee_allowance, employee_allowanceId } from './employee_allowance';
import type { employee_bank_detail, employee_bank_detailId } from './employee_bank_detail';
import type { employee_document, employee_documentId } from './employee_document';
import type { employee_role_mapping, employee_role_mappingId } from './employee_role_mapping';
import type {
  employee_salary_information,
  employee_salary_informationId,
} from './employee_salary_information';
import type { employee_work_detail, employee_work_detailId } from './employee_work_detail';
import type { master_gender, master_genderId } from './master_gender';
import type { project_manager, project_managerId } from './project_manager';
import type { project_team_head, project_team_headId } from './project_team_head';
import type { project_team_member, project_team_memberId } from './project_team_member';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface employee_informationAttributes {
  id: string;
  user_id: string;
  workspace_id?: string;
  name?: string;
  gender?: number;
  email?: string;
  mobile_number?: string;
  profile_pic?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  emergency_number?: string;
  nationality?: string;
  blood_group?: string;
  marital_status?: string;
  religion?: string;
  date_of_birth?: string;
  employee_code?: string;
}

export type employee_informationPk = 'id';
export type employee_informationId = employee_information[employee_informationPk];
export type employee_informationOptionalAttributes =
  | 'workspace_id'
  | 'name'
  | 'gender'
  | 'email'
  | 'mobile_number'
  | 'profile_pic'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at'
  | 'emergency_number'
  | 'nationality'
  | 'blood_group'
  | 'marital_status'
  | 'religion'
  | 'date_of_birth'
  | 'employee_code';
export type employee_informationCreationAttributes = Optional<
  employee_informationAttributes,
  employee_informationOptionalAttributes
>;

export class employee_information
  extends Model<employee_informationAttributes, employee_informationCreationAttributes>
  implements employee_informationAttributes
{
  id!: string;
  user_id!: string;
  workspace_id?: string;
  name?: string;
  gender?: number;
  email?: string;
  mobile_number?: string;
  profile_pic?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  emergency_number?: string;
  nationality?: string;
  blood_group?: string;
  marital_status?: string;
  religion?: string;
  date_of_birth?: string;
  employee_code?: string;

  // employee_information hasMany asset_user_information via assigned_to
  asset_user_informations!: asset_user_information[];
  getAsset_user_informations!: Sequelize.HasManyGetAssociationsMixin<asset_user_information>;
  setAsset_user_informations!: Sequelize.HasManySetAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addAsset_user_information!: Sequelize.HasManyAddAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addAsset_user_informations!: Sequelize.HasManyAddAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  createAsset_user_information!: Sequelize.HasManyCreateAssociationMixin<asset_user_information>;
  removeAsset_user_information!: Sequelize.HasManyRemoveAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  removeAsset_user_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasAsset_user_information!: Sequelize.HasManyHasAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasAsset_user_informations!: Sequelize.HasManyHasAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  countAsset_user_informations!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany asset_user_information via maintained_by
  maintained_by_asset_user_informations!: asset_user_information[];
  getMaintained_by_asset_user_informations!: Sequelize.HasManyGetAssociationsMixin<asset_user_information>;
  setMaintained_by_asset_user_informations!: Sequelize.HasManySetAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addMaintained_by_asset_user_information!: Sequelize.HasManyAddAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addMaintained_by_asset_user_informations!: Sequelize.HasManyAddAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  createMaintained_by_asset_user_information!: Sequelize.HasManyCreateAssociationMixin<asset_user_information>;
  removeMaintained_by_asset_user_information!: Sequelize.HasManyRemoveAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  removeMaintained_by_asset_user_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasMaintained_by_asset_user_information!: Sequelize.HasManyHasAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasMaintained_by_asset_user_informations!: Sequelize.HasManyHasAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  countMaintained_by_asset_user_informations!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_address via emp_id
  employee_addresses!: employee_address[];
  getEmployee_addresses!: Sequelize.HasManyGetAssociationsMixin<employee_address>;
  setEmployee_addresses!: Sequelize.HasManySetAssociationsMixin<
    employee_address,
    employee_addressId
  >;
  addEmployee_address!: Sequelize.HasManyAddAssociationMixin<employee_address, employee_addressId>;
  addEmployee_addresses!: Sequelize.HasManyAddAssociationsMixin<
    employee_address,
    employee_addressId
  >;
  createEmployee_address!: Sequelize.HasManyCreateAssociationMixin<employee_address>;
  removeEmployee_address!: Sequelize.HasManyRemoveAssociationMixin<
    employee_address,
    employee_addressId
  >;
  removeEmployee_addresses!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_address,
    employee_addressId
  >;
  hasEmployee_address!: Sequelize.HasManyHasAssociationMixin<employee_address, employee_addressId>;
  hasEmployee_addresses!: Sequelize.HasManyHasAssociationsMixin<
    employee_address,
    employee_addressId
  >;
  countEmployee_addresses!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_allowance via emp_id
  employee_allowances!: employee_allowance[];
  getEmployee_allowances!: Sequelize.HasManyGetAssociationsMixin<employee_allowance>;
  setEmployee_allowances!: Sequelize.HasManySetAssociationsMixin<
    employee_allowance,
    employee_allowanceId
  >;
  addEmployee_allowance!: Sequelize.HasManyAddAssociationMixin<
    employee_allowance,
    employee_allowanceId
  >;
  addEmployee_allowances!: Sequelize.HasManyAddAssociationsMixin<
    employee_allowance,
    employee_allowanceId
  >;
  createEmployee_allowance!: Sequelize.HasManyCreateAssociationMixin<employee_allowance>;
  removeEmployee_allowance!: Sequelize.HasManyRemoveAssociationMixin<
    employee_allowance,
    employee_allowanceId
  >;
  removeEmployee_allowances!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_allowance,
    employee_allowanceId
  >;
  hasEmployee_allowance!: Sequelize.HasManyHasAssociationMixin<
    employee_allowance,
    employee_allowanceId
  >;
  hasEmployee_allowances!: Sequelize.HasManyHasAssociationsMixin<
    employee_allowance,
    employee_allowanceId
  >;
  countEmployee_allowances!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_bank_detail via emp_id
  employee_bank_details!: employee_bank_detail[];
  getEmployee_bank_details!: Sequelize.HasManyGetAssociationsMixin<employee_bank_detail>;
  setEmployee_bank_details!: Sequelize.HasManySetAssociationsMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  addEmployee_bank_detail!: Sequelize.HasManyAddAssociationMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  addEmployee_bank_details!: Sequelize.HasManyAddAssociationsMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  createEmployee_bank_detail!: Sequelize.HasManyCreateAssociationMixin<employee_bank_detail>;
  removeEmployee_bank_detail!: Sequelize.HasManyRemoveAssociationMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  removeEmployee_bank_details!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  hasEmployee_bank_detail!: Sequelize.HasManyHasAssociationMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  hasEmployee_bank_details!: Sequelize.HasManyHasAssociationsMixin<
    employee_bank_detail,
    employee_bank_detailId
  >;
  countEmployee_bank_details!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_document via emp_id
  employee_documents!: employee_document[];
  getEmployee_documents!: Sequelize.HasManyGetAssociationsMixin<employee_document>;
  setEmployee_documents!: Sequelize.HasManySetAssociationsMixin<
    employee_document,
    employee_documentId
  >;
  addEmployee_document!: Sequelize.HasManyAddAssociationMixin<
    employee_document,
    employee_documentId
  >;
  addEmployee_documents!: Sequelize.HasManyAddAssociationsMixin<
    employee_document,
    employee_documentId
  >;
  createEmployee_document!: Sequelize.HasManyCreateAssociationMixin<employee_document>;
  removeEmployee_document!: Sequelize.HasManyRemoveAssociationMixin<
    employee_document,
    employee_documentId
  >;
  removeEmployee_documents!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_document,
    employee_documentId
  >;
  hasEmployee_document!: Sequelize.HasManyHasAssociationMixin<
    employee_document,
    employee_documentId
  >;
  hasEmployee_documents!: Sequelize.HasManyHasAssociationsMixin<
    employee_document,
    employee_documentId
  >;
  countEmployee_documents!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_role_mapping via emp_id
  employee_role_mappings!: employee_role_mapping[];
  getEmployee_role_mappings!: Sequelize.HasManyGetAssociationsMixin<employee_role_mapping>;
  setEmployee_role_mappings!: Sequelize.HasManySetAssociationsMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  addEmployee_role_mapping!: Sequelize.HasManyAddAssociationMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  addEmployee_role_mappings!: Sequelize.HasManyAddAssociationsMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  createEmployee_role_mapping!: Sequelize.HasManyCreateAssociationMixin<employee_role_mapping>;
  removeEmployee_role_mapping!: Sequelize.HasManyRemoveAssociationMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  removeEmployee_role_mappings!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  hasEmployee_role_mapping!: Sequelize.HasManyHasAssociationMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  hasEmployee_role_mappings!: Sequelize.HasManyHasAssociationsMixin<
    employee_role_mapping,
    employee_role_mappingId
  >;
  countEmployee_role_mappings!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_salary_information via emp_id
  employee_salary_informations!: employee_salary_information[];
  getEmployee_salary_informations!: Sequelize.HasManyGetAssociationsMixin<employee_salary_information>;
  setEmployee_salary_informations!: Sequelize.HasManySetAssociationsMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  addEmployee_salary_information!: Sequelize.HasManyAddAssociationMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  addEmployee_salary_informations!: Sequelize.HasManyAddAssociationsMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  createEmployee_salary_information!: Sequelize.HasManyCreateAssociationMixin<employee_salary_information>;
  removeEmployee_salary_information!: Sequelize.HasManyRemoveAssociationMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  removeEmployee_salary_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  hasEmployee_salary_information!: Sequelize.HasManyHasAssociationMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  hasEmployee_salary_informations!: Sequelize.HasManyHasAssociationsMixin<
    employee_salary_information,
    employee_salary_informationId
  >;
  countEmployee_salary_informations!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany employee_work_detail via emp_id
  employee_work_details!: employee_work_detail[];
  getEmployee_work_details!: Sequelize.HasManyGetAssociationsMixin<employee_work_detail>;
  setEmployee_work_details!: Sequelize.HasManySetAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  addEmployee_work_detail!: Sequelize.HasManyAddAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  addEmployee_work_details!: Sequelize.HasManyAddAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  createEmployee_work_detail!: Sequelize.HasManyCreateAssociationMixin<employee_work_detail>;
  removeEmployee_work_detail!: Sequelize.HasManyRemoveAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  removeEmployee_work_details!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  hasEmployee_work_detail!: Sequelize.HasManyHasAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  hasEmployee_work_details!: Sequelize.HasManyHasAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  countEmployee_work_details!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany project_manager via employee_id
  project_managers!: project_manager[];
  getProject_managers!: Sequelize.HasManyGetAssociationsMixin<project_manager>;
  setProject_managers!: Sequelize.HasManySetAssociationsMixin<project_manager, project_managerId>;
  addProject_manager!: Sequelize.HasManyAddAssociationMixin<project_manager, project_managerId>;
  addProject_managers!: Sequelize.HasManyAddAssociationsMixin<project_manager, project_managerId>;
  createProject_manager!: Sequelize.HasManyCreateAssociationMixin<project_manager>;
  removeProject_manager!: Sequelize.HasManyRemoveAssociationMixin<
    project_manager,
    project_managerId
  >;
  removeProject_managers!: Sequelize.HasManyRemoveAssociationsMixin<
    project_manager,
    project_managerId
  >;
  hasProject_manager!: Sequelize.HasManyHasAssociationMixin<project_manager, project_managerId>;
  hasProject_managers!: Sequelize.HasManyHasAssociationsMixin<project_manager, project_managerId>;
  countProject_managers!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany project_team_head via employee_id
  project_team_heads!: project_team_head[];
  getProject_team_heads!: Sequelize.HasManyGetAssociationsMixin<project_team_head>;
  setProject_team_heads!: Sequelize.HasManySetAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  addProject_team_head!: Sequelize.HasManyAddAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  addProject_team_heads!: Sequelize.HasManyAddAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  createProject_team_head!: Sequelize.HasManyCreateAssociationMixin<project_team_head>;
  removeProject_team_head!: Sequelize.HasManyRemoveAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  removeProject_team_heads!: Sequelize.HasManyRemoveAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  hasProject_team_head!: Sequelize.HasManyHasAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  hasProject_team_heads!: Sequelize.HasManyHasAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  countProject_team_heads!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information hasMany project_team_member via employee_id
  project_team_members!: project_team_member[];
  getProject_team_members!: Sequelize.HasManyGetAssociationsMixin<project_team_member>;
  setProject_team_members!: Sequelize.HasManySetAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  addProject_team_member!: Sequelize.HasManyAddAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  addProject_team_members!: Sequelize.HasManyAddAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  createProject_team_member!: Sequelize.HasManyCreateAssociationMixin<project_team_member>;
  removeProject_team_member!: Sequelize.HasManyRemoveAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  removeProject_team_members!: Sequelize.HasManyRemoveAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  hasProject_team_member!: Sequelize.HasManyHasAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  hasProject_team_members!: Sequelize.HasManyHasAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  countProject_team_members!: Sequelize.HasManyCountAssociationsMixin;
  // employee_information belongsTo master_gender via gender
  gender_master_gender!: master_gender;
  getGender_master_gender!: Sequelize.BelongsToGetAssociationMixin<master_gender>;
  setGender_master_gender!: Sequelize.BelongsToSetAssociationMixin<master_gender, master_genderId>;
  createGender_master_gender!: Sequelize.BelongsToCreateAssociationMixin<master_gender>;
  // employee_information belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_information belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_information belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_information belongsTo user via user_id
  user!: user;
  getUser!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUser!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUser!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_information belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof employee_information {
    return employee_information.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        workspace_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'workspaces',
            key: 'id',
          },
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        gender: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: 'master_genders',
            key: 'id',
          },
        },
        email: {
          type: DataTypes.STRING(255),
          allowNull: true,
          unique: 'employee_informations_email_key',
        },
        mobile_number: {
          type: DataTypes.STRING(255),
          allowNull: true,
          unique: 'employee_informations_mobile_number_key',
        },
        profile_pic: {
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
        emergency_number: {
          type: DataTypes.STRING(255),
          allowNull: true,
          unique: 'employee_informations_emergency_number_key',
        },
        nationality: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        blood_group: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        marital_status: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        religion: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        date_of_birth: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        employee_code: {
          type: DataTypes.STRING(255),
          allowNull: true,
          unique: 'employee_informations_employee_code_key',
        },
      },
      {
        sequelize,
        tableName: 'employee_informations',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'employee_informations_email_key',
            unique: true,
            fields: [{ name: 'email' }],
          },
          {
            name: 'employee_informations_emergency_number_key',
            unique: true,
            fields: [{ name: 'emergency_number' }],
          },
          {
            name: 'employee_informations_employee_code_key',
            unique: true,
            fields: [{ name: 'employee_code' }],
          },
          {
            name: 'employee_informations_mobile_number_key',
            unique: true,
            fields: [{ name: 'mobile_number' }],
          },
          {
            name: 'employee_informations_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}

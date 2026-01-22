import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { org_unit_employee, org_unit_employeeId } from './org_unit_employee';
import type { org_unit_head, org_unit_headId } from './org_unit_head';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface org_unitAttributes {
  id: string;
  workspace_id: string;
  parent_org_unit_id?: string;
  name: string;
  description?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  unit_type?: string;
  display_as_person_card?: boolean;
  hierarchy_level?: number;
  metadata?: object;
}

export type org_unitPk = 'id';
export type org_unitId = org_unit[org_unitPk];
export type org_unitOptionalAttributes =
  | 'parent_org_unit_id'
  | 'description'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at'
  | 'unit_type'
  | 'display_as_person_card'
  | 'hierarchy_level'
  | 'metadata';
export type org_unitCreationAttributes = Optional<org_unitAttributes, org_unitOptionalAttributes>;

export class org_unit
  extends Model<org_unitAttributes, org_unitCreationAttributes>
  implements org_unitAttributes
{
  id!: string;
  workspace_id!: string;
  parent_org_unit_id?: string;
  name!: string;
  description?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  unit_type?: string;
  display_as_person_card?: boolean;
  hierarchy_level?: number;
  metadata?: object;

  // org_unit hasMany org_unit_employee via org_unit_id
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
  // org_unit hasMany org_unit_head via org_unit_id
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
  // org_unit belongsTo org_unit via parent_org_unit_id
  parent_org_unit!: org_unit;
  getParent_org_unit!: Sequelize.BelongsToGetAssociationMixin<org_unit>;
  setParent_org_unit!: Sequelize.BelongsToSetAssociationMixin<org_unit, org_unitId>;
  createParent_org_unit!: Sequelize.BelongsToCreateAssociationMixin<org_unit>;
  // org_unit belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof org_unit {
    return org_unit.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        workspace_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'workspaces',
            key: 'id',
          },
        },
        parent_org_unit_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'org_units',
            key: 'id',
          },
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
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
        unit_type: {
          type: DataTypes.STRING(50),
          allowNull: true,
          defaultValue: 'DEPARTMENT',
          comment: 'Type of org unit: ROLE, DEPARTMENT, TEAM, DIVISION, etc.',
        },
        display_as_person_card: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
          comment: 'Whether to display as person card (white) or department box (blue)',
        },
        hierarchy_level: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: 0,
          comment: 'Hierarchy level for ordering: 0=CEO, 1=COO, 2=Team Head, etc.',
        },
        metadata: {
          type: DataTypes.JSONB,
          allowNull: true,
          defaultValue: {},
          comment: 'Flexible JSONB field for custom rules and configuration',
        },
      },
      {
        sequelize,
        tableName: 'org_units',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'idx_org_units_display_as_person_card',
            fields: [{ name: 'display_as_person_card' }],
          },
          {
            name: 'idx_org_units_hierarchy_level',
            fields: [{ name: 'hierarchy_level' }],
          },
          {
            name: 'idx_org_units_unit_type',
            fields: [{ name: 'unit_type' }],
          },
          {
            name: 'org_units_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}

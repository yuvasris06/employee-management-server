import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { assets_information, assets_informationId } from './assets_information';
import type { user, userId } from './user';

export interface asset_imageAttributes {
  id: string;
  asset_id?: string;
  document_url?: string;
  meta_data?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type asset_imagePk = 'id';
export type asset_imageId = asset_image[asset_imagePk];
export type asset_imageOptionalAttributes =
  | 'asset_id'
  | 'document_url'
  | 'meta_data'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type asset_imageCreationAttributes = Optional<
  asset_imageAttributes,
  asset_imageOptionalAttributes
>;

export class asset_image
  extends Model<asset_imageAttributes, asset_imageCreationAttributes>
  implements asset_imageAttributes
{
  id!: string;
  asset_id?: string;
  document_url?: string;
  meta_data?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // asset_image belongsTo assets_information via asset_id
  asset!: assets_information;
  getAsset!: Sequelize.BelongsToGetAssociationMixin<assets_information>;
  setAsset!: Sequelize.BelongsToSetAssociationMixin<assets_information, assets_informationId>;
  createAsset!: Sequelize.BelongsToCreateAssociationMixin<assets_information>;
  // asset_image belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // asset_image belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // asset_image belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof asset_image {
    return asset_image.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        asset_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'assets_informations',
            key: 'id',
          },
        },
        document_url: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        meta_data: {
          type: DataTypes.JSONB,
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
        tableName: 'asset_images',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'asset_images_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}

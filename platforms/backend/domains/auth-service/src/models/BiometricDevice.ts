import { Model, DataTypes, Sequelize } from 'sequelize';

export interface BiometricDeviceAttributes {
  id: string;
  userId: string;
  deviceName: string;
  deviceType: 'fingerprint' | 'face' | 'iris' | 'voice' | 'unknown';
  platform: 'ios' | 'android' | 'windows' | 'macos' | 'linux';
  credentialId: string;
  publicKey: string;
  enrolledAt: Date;
  lastUsedAt?: Date;
  isActive: boolean;
  trustScore: number;
}

export class BiometricDeviceModel
  extends Model<BiometricDeviceAttributes>
  implements BiometricDeviceAttributes
{
  public id!: string;
  public userId!: string;
  public deviceName!: string;
  public deviceType!: 'fingerprint' | 'face' | 'iris' | 'voice' | 'unknown';
  public platform!: 'ios' | 'android' | 'windows' | 'macos' | 'linux';
  public credentialId!: string;
  public publicKey!: string;
  public enrolledAt!: Date;
  public lastUsedAt?: Date;
  public isActive!: boolean;
  public trustScore!: number;

  public static initialize(sequelize: Sequelize) {
    BiometricDeviceModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'user_id',
        },
        deviceName: {
          type: DataTypes.STRING(255),
          allowNull: false,
          field: 'device_name',
        },
        deviceType: {
          type: DataTypes.ENUM('fingerprint', 'face', 'iris', 'voice', 'unknown'),
          allowNull: false,
          field: 'device_type',
        },
        platform: {
          type: DataTypes.ENUM('ios', 'android', 'windows', 'macos', 'linux'),
          allowNull: false,
        },
        credentialId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'credential_id',
        },
        publicKey: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: 'public_key',
        },
        enrolledAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
          field: 'enrolled_at',
        },
        lastUsedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_used_at',
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
        trustScore: {
          type: DataTypes.DECIMAL(3, 2),
          allowNull: false,
          defaultValue: 0.5,
          field: 'trust_score',
          validate: {
            min: 0.0,
            max: 1.0,
          },
        },
      },
      {
        sequelize,
        tableName: 'biometric_devices',
        timestamps: false,
        indexes: [
          {
            fields: ['user_id'],
          },
          {
            fields: ['credential_id'],
          },
          {
            fields: ['user_id', 'is_active'],
          },
        ],
      }
    );
  }
}

export default BiometricDeviceModel;

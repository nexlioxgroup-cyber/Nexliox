import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('vector_index')
@Index(['documentType'])
@Index(['userId'])
@Index(['createdAt'])
export class VectorIndexEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  documentId: string;

  @Column('varchar')
  documentType: 'POST' | 'VIDEO' | 'ARTICLE' | 'PROFILE' | 'COMMUNITY' | 'JOB' | 'PRODUCT';

  @Column('varchar')
  title: string;

  @Column('text')
  description: string;

  @Column('vector')
  embedding: number[];

  @Column('uuid')
  userId: string;

  @Column('text', { array: true, default: [] })
  tags: string[];

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

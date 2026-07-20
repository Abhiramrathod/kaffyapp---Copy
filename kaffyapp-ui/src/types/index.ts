export interface TopicInfo {
  topicName: string;
  partitionCount: number;
  preferredPercentage: number;
  underReplicatedPartitions: number;
  hasCustomConfig: boolean;
}

export interface TopicDetails {
  topicName: string;
  partitionCount: number;
  replicationFactor: number;
  configurations: Record<string, string>;
  partitions: PartitionDetails[];
  consumerGroups: ConsumerGroupInfo[];
}

export interface PartitionDetails {
  partitionId: number;
  leaderId: number;
  replicas: number[];
  inSyncReplicas: number[];
  isUnderReplicated: boolean;
  isPreferredLeader: boolean;
  earliestOffset: number;
  latestOffset: number;
  messageCount: number;
}

export interface ConsumerGroupInfo {
  groupId: string;
  state: string;
  groupEpoch: number;
  members: ConsumerMemberInfo[];
}

export interface ConsumerMemberInfo {
  memberId: string;
  instanceId: string;
  clientId: string;
  host: string;
  assignedPartitions: number[];
}

export interface ClusterInfo {
  clusterId: string;
  bootstrapServers: string;
  totalTopics: number;
  totalPartitions: number;
  preferredLeaderPercentage: number;
  underReplicatedPartitions: number;
  controller: ControllerInfo;
}

export interface ControllerInfo {
  id: number;
  host: string;
  port: number;
}

export interface BrokerInfo {
  brokerId: number;
  hostname: string;
  port: number;
  rack: string | null;
  isController: boolean;
  partitionCount: number;
  partitionPercentage: number;
}

export interface PartitionMessage {
  offset: number;
  key: string | null;
  value: string | null;
  timestamp: string;
  headers: Record<string, string>;
  partition: number;
  topic: string;
}

export interface CreateTopicRequest {
  topicName: string;
  noOfPartitions: number;
  replicas: number;
}

export interface PublishMessageRequest {
  topicName: string;
  key: string | null;
  value: string;
}

import type {
  ClusterInfo,
  TopicInfo,
  TopicDetails,
  BrokerInfo,
  PartitionMessage,
  CreateTopicRequest,
  PublishMessageRequest,
} from '../types';

const BASE_URL = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(BASE_URL + endpoint, {
    headers: {
      'Cache-Control': 'no-cache',
      'Accept': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const api = {
  getClusterInfo: () => request<ClusterInfo>('/clusterInfo'),
  getTopics: (search?: string) =>
    request<TopicInfo[]>(search ? `/topics?search=${encodeURIComponent(search)}` : '/topics'),
  getTopicDetails: (name: string) =>
    request<TopicDetails>(`/topics/${encodeURIComponent(name)}`),
  getBrokers: () => request<BrokerInfo[]>('/brokerInfo'),
  getPartitionMessages: (topic: string, partition: number) =>
    request<PartitionMessage[]>(`/topics/${encodeURIComponent(topic)}/partitions/${partition}/messages`),
  getMessageAtOffset: (topic: string, partition: number, offset: number) =>
    request<PartitionMessage[]>(`/topics/${encodeURIComponent(topic)}/partitions/${partition}/messages/${offset}`),
  getMessageDetails: (topic: string, partition: number, offset: number) =>
    request<PartitionMessage>(`/message/${encodeURIComponent(topic)}/${partition}/${offset}`),
  createTopic: (req: CreateTopicRequest) =>
    request<void>('/createTopic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }),
  deleteTopic: (name: string) =>
    request<void>(`/deleteTopic?topicName=${encodeURIComponent(name)}`, { method: 'POST' }),
  publishMessage: (req: PublishMessageRequest) =>
    request<string>('/send/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }),
};

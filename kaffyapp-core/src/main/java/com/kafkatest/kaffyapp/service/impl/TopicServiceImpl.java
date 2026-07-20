package com.kafkatest.kaffyapp.service.impl;

import com.kafkatest.kaffyapp.dto.consumer.ConsumerGroupInfo;
import com.kafkatest.kaffyapp.dto.consumer.ConsumerMemberInfo;
import com.kafkatest.kaffyapp.dto.message.PartitionDetails;
import com.kafkatest.kaffyapp.dto.topic.CreateTopicRequest;
import com.kafkatest.kaffyapp.dto.topic.InternalTopicsInfo;
import com.kafkatest.kaffyapp.dto.topic.TopicDetails;
import com.kafkatest.kaffyapp.dto.topic.TopicInfo;
import com.kafkatest.kaffyapp.service.TopicService;
import org.apache.kafka.clients.admin.*;
import org.apache.kafka.common.TopicPartitionInfo;
import org.apache.kafka.common.config.ConfigResource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
public class TopicServiceImpl implements TopicService {
    private static final Logger logger = LoggerFactory.getLogger(TopicServiceImpl.class);

    @Autowired
    private AdminClient adminClient;

    @Override
    public Set<String> getAllTopics() {
        try {
            ListTopicsResult topicsResult = adminClient.listTopics();
            return topicsResult.names().get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while getting topics", e);
            return Collections.emptySet();
        } catch (ExecutionException e) {
            logger.error("Error getting topics", e);
            return Collections.emptySet();
        }
    }

    @Override
    public List<TopicInfo> getTopics(String searchFilter) {
        try {
            Set<String> topicNames = getAllTopics();
            if (searchFilter != null && !searchFilter.trim().isEmpty()) {
                topicNames = topicNames.stream()
                        .filter(name -> name.toLowerCase(Locale.ROOT).contains(searchFilter.toLowerCase(Locale.ROOT)))
                        .collect(Collectors.toSet());
            }

            if (topicNames.isEmpty()) {
                return Collections.emptyList();
            }

            DescribeTopicsResult topicsDescResult = adminClient.describeTopics(topicNames);
            Map<String, TopicDescription> topicDescriptions = topicsDescResult.allTopicNames().get();

            List<ConfigResource> configResources = topicNames.stream()
                    .map(name -> new ConfigResource(ConfigResource.Type.TOPIC, name))
                    .collect(Collectors.toList());

            DescribeConfigsResult configsResult = adminClient.describeConfigs(configResources);
            Map<ConfigResource, Config> configs = configsResult.all().get();

            return topicDescriptions.entrySet().stream().map(entry -> {
                String topicName = entry.getKey();
                TopicDescription topicDesc = entry.getValue();

                int partitionCount = topicDesc.partitions().size();
                int preferredLeaders = 0;
                int underReplicatedPartitions = 0;

                for (TopicPartitionInfo partitionInfo : topicDesc.partitions()) {
                    if (partitionInfo.leader() != null &&
                            !partitionInfo.replicas().isEmpty() &&
                            partitionInfo.leader().equals(partitionInfo.replicas().get(0))) {
                        preferredLeaders++;
                    }
                    if (partitionInfo.isr().size() < partitionInfo.replicas().size()) {
                        underReplicatedPartitions++;
                    }
                }

                double preferredPercentage = partitionCount > 0 ?
                        (preferredLeaders * 100.0) / partitionCount : 100.0;

                ConfigResource configResource = new ConfigResource(ConfigResource.Type.TOPIC, topicName);
                boolean hasCustomConfig = configs.containsKey(configResource) &&
                        configs.get(configResource).entries().stream()
                                .anyMatch(configEntry -> !configEntry.isDefault());

                return new TopicInfo(
                        topicName,
                        partitionCount,
                        preferredPercentage,
                        underReplicatedPartitions,
                        hasCustomConfig
                );
            }).collect(Collectors.toList());

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while getting topics", e);
            return Collections.emptyList();
        } catch (ExecutionException e) {
            logger.error("Error getting topics", e);
            return Collections.emptyList();
        }
    }

    @Override
    public List<InternalTopicsInfo> getTopicListing() {
        List<InternalTopicsInfo> internalTopics = new ArrayList<>();
        logger.info("Listing internal topics");
        try {
            ListTopicsOptions listTopicsOptions = new ListTopicsOptions().listInternal(true);
            ListTopicsResult topicsResult = adminClient.listTopics(listTopicsOptions);
            Collection<TopicListing> topicListings = topicsResult.listings().get();
            internalTopics = topicListings.stream()
                    .filter(TopicListing::isInternal)
                    .map(tpList -> new InternalTopicsInfo(
                            tpList.topicId(),
                            tpList.name()
                    ))
                    .collect(Collectors.toList());
            logger.info("Found {} internal topics", internalTopics.size());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while listing internal topics", e);
        } catch (ExecutionException e) {
            logger.error("Error listing internal topics", e);
        }
        return internalTopics;
    }

    @Override
    public void createTopic(CreateTopicRequest request) throws ExecutionException, InterruptedException {
        Set<String> listOfTopics = getAllTopics();
        if (listOfTopics.contains(request.getTopicName())) {
            return;
        }
        NewTopic newTopic = new NewTopic(request.getTopicName(), request.getNoOfPartitions(), request.getReplicas());
        CreateTopicsResult results = adminClient.createTopics(List.of(newTopic));
        results.all().get();
    }

    @Override
    public void deleteTopic(String topicName) {
        try {
            DeleteTopicsResult result = adminClient.deleteTopics(List.of(topicName));
            result.all().get();
            logger.info("Successfully deleted topic: {}", topicName);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while deleting topic: {}", topicName, e);
            throw new RuntimeException("Failed to delete topic: " + topicName, e);
        } catch (ExecutionException e) {
            logger.error("Error deleting topic: {}", topicName, e);
            throw new RuntimeException("Failed to delete topic: " + topicName, e);
        }
    }

    @Override
    public TopicDetails getTopicDetails(String topicName) {
        try {
            TopicDescription topicDescription = adminClient
                    .describeTopics(List.of(topicName))
                    .allTopicNames()
                    .get()
                    .get(topicName);

            int partitionCount = topicDescription.partitions().size();
            int replicationFactor = partitionCount == 0 ? 0 : topicDescription.partitions().get(0).replicas().size();

            ConfigResource configResource = new ConfigResource(ConfigResource.Type.TOPIC, topicName);
            Config config = adminClient
                    .describeConfigs(Collections.singleton(configResource))
                    .all()
                    .get()
                    .get(configResource);

            Map<String, String> configurations = new HashMap<>();
            if (config != null) {
                config.entries().stream()
                        .filter(entry -> !entry.isDefault())
                        .forEach(entry -> configurations.put(entry.name(), entry.value()));
            }
            logger.info("Configuration retrieved for topic: {}, custom configs: {}", topicName, configurations.size());

            List<PartitionDetails> partitions = topicDescription.partitions().stream().map(partitionInfo -> {
                List<Integer> replicas = partitionInfo.replicas().stream().map(org.apache.kafka.common.Node::id).collect(Collectors.toList());
                List<Integer> isr = partitionInfo.isr().stream().map(org.apache.kafka.common.Node::id).collect(Collectors.toList());

                boolean isUnderReplicated = isr.size() < replicas.size();
                boolean isPreferredLeader = partitionInfo.leader() != null &&
                        !replicas.isEmpty() &&
                        partitionInfo.leader().id() == replicas.get(0);

                long earliestOffset = 0L, latestOffset = 0L, messageCount = 0L;
                try {
                    org.apache.kafka.common.TopicPartition tp = new org.apache.kafka.common.TopicPartition(topicName, partitionInfo.partition());
                    earliestOffset = adminClient
                            .listOffsets(Map.of(tp, OffsetSpec.earliest()))
                            .all()
                            .get()
                            .get(tp)
                            .offset();
                    latestOffset = adminClient
                            .listOffsets(Map.of(tp, OffsetSpec.latest()))
                            .all()
                            .get()
                            .get(tp)
                            .offset();
                    messageCount = latestOffset - earliestOffset;
                } catch (Exception ex) {
                    logger.warn("Could not fetch offsets for topic {} partition {}", topicName, partitionInfo.partition(), ex);
                }

                return new PartitionDetails(
                        partitionInfo.partition(),
                        partitionInfo.leader() != null ? partitionInfo.leader().id() : -1,
                        replicas,
                        isr,
                        isUnderReplicated,
                        isPreferredLeader,
                        earliestOffset,
                        latestOffset,
                        messageCount
                );
            }).collect(Collectors.toList());

            logger.info("Partition details built for {} partitions", partitions.size());

            List<ConsumerGroupInfo> consumerGroups = new ArrayList<>();
            Collection<ConsumerGroupListing> groupListings = adminClient.listConsumerGroups().all().get();

            List<String> groupIds = groupListings.stream()
                    .map(ConsumerGroupListing::groupId)
                    .collect(Collectors.toList());

            if (!groupIds.isEmpty()) {
                Map<String, ConsumerGroupDescription> groupDescriptions = adminClient
                        .describeConsumerGroups(groupIds)
                        .all()
                        .get();

                for (ConsumerGroupDescription groupDescription : groupDescriptions.values()) {
                    boolean hasTopic = groupDescription.members().stream()
                            .flatMap(member -> member.assignment().topicPartitions().stream())
                            .anyMatch(tp -> tp.topic().equals(topicName));
                    if (!hasTopic) continue;

                    List<ConsumerMemberInfo> members = groupDescription.members().stream()
                            .map(memberDesc -> new ConsumerMemberInfo(
                                    memberDesc.consumerId(),
                                    memberDesc.groupInstanceId().orElse(""),
                                    memberDesc.clientId(),
                                    memberDesc.host(),
                                    memberDesc.assignment().topicPartitions().stream()
                                            .filter(tp -> tp.topic().equals(topicName))
                                            .map(org.apache.kafka.common.TopicPartition::partition)
                                            .collect(Collectors.toList())
                            ))
                            .collect(Collectors.toList());

                    consumerGroups.add(new ConsumerGroupInfo(
                            groupDescription.groupId(),
                            groupDescription.groupState().toString(),
                            groupDescription.groupEpoch().orElse(0),
                            members
                    ));
                }
            }
            logger.info("Consumer groups retrieved: {} groups", consumerGroups.size());

            TopicDetails result = new TopicDetails(
                    topicName,
                    partitionCount,
                    replicationFactor,
                    configurations,
                    partitions,
                    consumerGroups
            );

            logger.info("Topic details successfully created for: {}", topicName);
            return result;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while getting topic details for: {}", topicName, e);
            return null;
        } catch (ExecutionException e) {
            logger.error("Error getting topic details for: {}", topicName, e);
            return null;
        }
    }
}

package com.kafkatest.kaffyapp.service.impl;

import com.kafkatest.kaffyapp.dto.cluster.BrokerInfo;
import com.kafkatest.kaffyapp.dto.cluster.ClusterDescription;
import com.kafkatest.kaffyapp.service.BrokerService;
import com.kafkatest.kaffyapp.service.ClusterService;
import org.apache.kafka.clients.admin.AdminClient;
import org.apache.kafka.clients.admin.DescribeTopicsResult;
import org.apache.kafka.clients.admin.ListTopicsResult;
import org.apache.kafka.clients.admin.TopicDescription;
import org.apache.kafka.common.Node;
import org.apache.kafka.common.TopicPartitionInfo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
public class BrokerServiceImpl implements BrokerService {
    private static final Logger logger = LoggerFactory.getLogger(BrokerServiceImpl.class);

    @Autowired
    private AdminClient adminClient;

    @Autowired
    private ClusterService clusterService;

    @Override
    public List<BrokerInfo> getBrokers() {
        try {
            ClusterDescription clusterDescription = clusterService.getClusterDescription();

            Collection<Node> nodes = clusterDescription.getNodes();
            Node controller = clusterDescription.getController();

            Map<Integer, Integer> brokerPartitionCount = getBrokerPartitionCount();
            int totalPartitions = brokerPartitionCount.values().stream().mapToInt(Integer::intValue).sum();

            return nodes.stream().map(node -> {
                int partitionCount = brokerPartitionCount.getOrDefault(node.id(), 0);
                double partitionPercentage = totalPartitions > 0 ?
                        (partitionCount * 100.0) / totalPartitions : 0.0;

                return new BrokerInfo(
                        node.id(),
                        node.host(),
                        node.port(),
                        node.rack(),
                        controller != null && controller.id() == node.id(),
                        partitionCount,
                        partitionPercentage
                );
            }).collect(Collectors.toList());

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while getting brokers", e);
            return Collections.emptyList();
        } catch (ExecutionException e) {
            logger.error("Error getting brokers", e);
            return Collections.emptyList();
        }
    }

    private Map<Integer, Integer> getBrokerPartitionCount() {
        try {
            ListTopicsResult topicsResult = adminClient.listTopics();
            Set<String> topicNames = topicsResult.names().get();
            if (topicNames.isEmpty()) {
                return Collections.emptyMap();
            }

            DescribeTopicsResult topicsDescResult = adminClient.describeTopics(topicNames);
            Map<String, TopicDescription> topicDescriptions = topicsDescResult.allTopicNames().get();

            Map<Integer, Integer> brokerPartitionCount = new HashMap<>();

            for (TopicDescription topicDesc : topicDescriptions.values()) {
                for (TopicPartitionInfo partitionInfo : topicDesc.partitions()) {
                    for (Node replica : partitionInfo.replicas()) {
                        brokerPartitionCount.merge(replica.id(), 1, Integer::sum);
                    }
                }
            }

            return brokerPartitionCount;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Thread interrupted while getting broker partition count", e);
            return Collections.emptyMap();
        } catch (ExecutionException e) {
            logger.error("Error getting broker partition count", e);
            return Collections.emptyMap();
        }
    }
}

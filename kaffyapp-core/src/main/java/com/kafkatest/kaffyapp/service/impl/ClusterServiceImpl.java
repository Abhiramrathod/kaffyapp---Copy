package com.kafkatest.kaffyapp.service.impl;

import com.kafkatest.kaffyapp.dto.cluster.ClusterDescription;
import com.kafkatest.kaffyapp.dto.cluster.ClusterInfo;
import com.kafkatest.kaffyapp.dto.cluster.Controller;
import com.kafkatest.kaffyapp.service.ClusterService;
import com.kafkatest.kaffyapp.service.TopicService;
import org.apache.kafka.clients.admin.*;
import org.apache.kafka.common.Node;
import org.apache.kafka.common.TopicPartitionInfo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ExecutionException;

@Service
public class ClusterServiceImpl implements ClusterService {
    private static final Logger logger = LoggerFactory.getLogger(ClusterServiceImpl.class);

    @Autowired
    private AdminClient adminClient;

    @Autowired
    private TopicService topicService;

    @Override
    public ClusterDescription getClusterDescription() throws ExecutionException, InterruptedException {
        DescribeClusterResult clusterResult = adminClient.describeCluster();
        Collection<Node> node = clusterResult.nodes().get();
        Node controller = clusterResult.controller().get();
        String clusterId = clusterResult.clusterId().get();

        return new ClusterDescription(
                clusterId,
                node,
                controller
        );
    }

    @Override
    public ClusterInfo getClusterInfo() throws ExecutionException, InterruptedException {
        Set<String> listOfTopics = topicService.getAllTopics();
        int topicsCount = listOfTopics.size();

        if (listOfTopics.isEmpty()) {
            DescribeClusterResult clusterResult = adminClient.describeCluster();
            Node controllerNode = clusterResult.controller().get();
            Controller controller = new Controller(controllerNode.id(), controllerNode.host(), controllerNode.port());
            return new ClusterInfo("kafka-cluster", "localHost:9092", 0, 0, 100.0, 0, controller);
        }

        DescribeTopicsResult topicsResult = adminClient.describeTopics(listOfTopics);
        Map<String, TopicDescription> topicDescriptionMap = topicsResult.allTopicNames().get();

        int preferredLeaders = 0;
        int underReplicatedPartitions = 0;
        int totalPartitionCount = 0;

        for (TopicDescription topicDesc : topicDescriptionMap.values()) {
            for (TopicPartitionInfo partitionInfo : topicDesc.partitions()) {
                totalPartitionCount++;
                if (partitionInfo.leader() != null &&
                        !partitionInfo.replicas().isEmpty() &&
                        partitionInfo.leader().equals(partitionInfo.replicas().get(0))) {
                    preferredLeaders++;
                }
                if (partitionInfo.isr().size() < partitionInfo.replicas().size()) {
                    underReplicatedPartitions++;
                }
            }
        }

        double preferredLeaderPercentage = totalPartitionCount > 0 ?
                (preferredLeaders * 100.0) / totalPartitionCount : 100.0;

        DescribeClusterResult clusterResult = adminClient.describeCluster();
        Node controllerNode = clusterResult.controller().get();
        Controller controller = new Controller(controllerNode.id(), controllerNode.host(), controllerNode.port());

        return new ClusterInfo("kafka-cluster", "localHost:9092", topicsCount, totalPartitionCount, preferredLeaderPercentage, underReplicatedPartitions, controller);
    }
}

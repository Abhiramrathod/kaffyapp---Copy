package com.kafkatest.kaffyapp.controller;

import com.kafkatest.kaffyapp.dto.cluster.BrokerInfo;
import com.kafkatest.kaffyapp.dto.cluster.ClusterInfo;
import com.kafkatest.kaffyapp.dto.message.PartitionMessage;
import com.kafkatest.kaffyapp.dto.message.PublishMessageRequest;
import com.kafkatest.kaffyapp.dto.topic.CreateTopicRequest;
import com.kafkatest.kaffyapp.dto.topic.InternalTopicsInfo;
import com.kafkatest.kaffyapp.dto.topic.TopicDetails;
import com.kafkatest.kaffyapp.dto.topic.TopicInfo;
import com.kafkatest.kaffyapp.service.BrokerService;
import com.kafkatest.kaffyapp.service.ClusterService;
import com.kafkatest.kaffyapp.service.MessageService;
import com.kafkatest.kaffyapp.service.TopicService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.ExecutionException;

@RequestMapping("/api")
@RestController
public class KaffyappController {

    @Autowired
    private TopicService topicService;

    @Autowired
    private BrokerService brokerService;

    @Autowired
    private ClusterService clusterService;

    @Autowired
    private MessageService messageService;

    @GetMapping("/topics")
    public List<TopicInfo> getTopics (@RequestParam(required = false) String search) {
        return topicService.getTopics(search);
    }

    @PostMapping("/createTopic")
    public void createTopics(@RequestBody CreateTopicRequest request) throws ExecutionException, InterruptedException {
        topicService.createTopic(request);
    }

    @PostMapping("/deleteTopic")
    public void deleteTopic(@RequestParam String topicName) {
        topicService.deleteTopic(topicName);
    }

    @GetMapping("/clusterInfo")
    public ClusterInfo getClusterInfo() throws ExecutionException, InterruptedException {
        return clusterService.getClusterInfo();
    }

    @GetMapping("/brokerInfo")
    public List<BrokerInfo> getBrokersInfo() {
        return brokerService.getBrokers();
    }

    @GetMapping("/topics/{topicName}")
    public TopicDetails getTopicDetails(@PathVariable String topicName){
        return topicService.getTopicDetails(topicName);
    }

    @GetMapping("/topics/{topicName}/partitions/{partition}/messages/{offset}")
    public ResponseEntity<List<PartitionMessage>> getMessageAtOffset(
            @PathVariable String topicName,
            @PathVariable int partition,
            @PathVariable long offset) {
        try {
            List<PartitionMessage> message = messageService.getMessageAtOffset(topicName, partition, offset);
            if (message == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/topics/{topicName}/partitions/{partition}/messages")
    public ResponseEntity<List<PartitionMessage>> getMessagesInPartition(
            @PathVariable String topicName,
            @PathVariable int partition) {
        try {
            List<PartitionMessage> messages = messageService.getMessagesFromATopicPartition(topicName, partition);
            if (messages == null || messages.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/topics/{topicName}/messages")
    public ResponseEntity<List<PartitionMessage>> getMessagesFromTopic(
            @PathVariable String topicName) {
        try {
            List<PartitionMessage> messages = messageService.getMessagesFromTopic(topicName);
            if (messages == null || messages.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/send/")
    public ResponseEntity<String> publishMessage(@RequestBody PublishMessageRequest request) {
        try {
            messageService.sendMessage(request.getTopicName(), request.getKey(), request.getValue());
            return ResponseEntity.ok("Message published successfully");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to publish message");
        }
    }

    @GetMapping("/listingTopics")
    public ResponseEntity<List<InternalTopicsInfo>> getListing(){
        try {
            List<InternalTopicsInfo> topicListings = topicService.getTopicListing();
            return ResponseEntity.ok(topicListings);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/message/{topicName}/{partition}/{offset}")
    public ResponseEntity<PartitionMessage> getMessageDetails(
            @PathVariable String topicName,
            @PathVariable int partition,
            @PathVariable long offset) {
        try {
            List<PartitionMessage> messages = messageService.getMessageAtOffset(topicName, partition, offset);
            if (messages == null || messages.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(messages.get(0));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}

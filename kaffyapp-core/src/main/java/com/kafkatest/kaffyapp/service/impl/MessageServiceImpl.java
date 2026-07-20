package com.kafkatest.kaffyapp.service.impl;

import com.kafkatest.kaffyapp.dto.message.PartitionMessage;
import com.kafkatest.kaffyapp.service.MessageService;
import com.kafkatest.kaffyapp.service.mapper.MessageMapper;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.clients.producer.KafkaProducer;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.apache.kafka.common.TopicPartition;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class MessageServiceImpl implements MessageService {
    private static final Logger logger = LoggerFactory.getLogger(MessageServiceImpl.class);
    private static final int DEFAULT_MAX_POLLS = 100;
    private static final Duration DEFAULT_POLL_TIMEOUT = Duration.ofMillis(100);

    @Autowired
    private KafkaConsumer<String, String> kafkaConsumer;

    @Autowired
    private KafkaProducer<String, String> kafkaProducer;

    @Autowired
    private MessageMapper messageMapper;

    @Override
    public List<PartitionMessage> getMessageAtOffset(String topicName, int partition, long offset) {
        TopicPartition topicPartition = new TopicPartition(topicName, partition);
        try {
            var messages = getRecordAtOffset(topicPartition, offset);
            logger.info("Fetched {} messages from topic: {}, partition: {}, offset: {}", messages.size(), topicName, partition, offset);

            return messages.isEmpty() ? Collections.emptyList() :
                    messages.stream().map(messageMapper::convertToPartitionMessage).collect(Collectors.toList());
        } catch (Exception e) {
            logger.error("Failed to get messages from topic: {} at offset: {}", topicName, offset, e);
            throw new RuntimeException("Failed to get messages from topic: " + topicName, e);
        }
    }

    @Override
    public List<PartitionMessage> getMessagesFromATopicPartition(String topicName, int partition) {
        TopicPartition topicPartition = new TopicPartition(topicName, partition);

        try {
            List<ConsumerRecord<String, String>> records = getRecordsFromTopic(topicPartition);
            return records.stream().map(messageMapper::convertToPartitionMessage).collect(Collectors.toList());
        } catch (Exception e) {
            logger.error("Failed to get messages from topic: {} partition: {}", topicName, partition, e);
            throw new RuntimeException("Failed to get messages from topic: " + topicName, e);
        }
    }

    @Override
    public synchronized List<PartitionMessage> getMessagesFromTopic(String topicName) {
        try {
            List<PartitionMessage> allMessages = new ArrayList<>();
            Set<TopicPartition> topicPartitions = kafkaConsumer.partitionsFor(topicName).stream()
                    .map(partitionInfo -> new TopicPartition(partitionInfo.topic(), partitionInfo.partition()))
                    .collect(Collectors.toSet());
            logger.info("Found {} partitions for topic: {}", topicPartitions.size(), topicName);

            for (TopicPartition topicPartition : topicPartitions) {
                List<ConsumerRecord<String, String>> records = getRecordsFromTopic(topicPartition);
                allMessages.addAll(records.stream().map(messageMapper::convertToPartitionMessage).collect(Collectors.toList()));
            }
            return allMessages;
        } catch (Exception e) {
            logger.error("Failed to get messages from topic: {}", topicName, e);
            throw new RuntimeException("Failed to get messages from topic: " + topicName, e);
        }
    }

    @Override
    public void sendMessage(String topicName, String key, String value) {
        try {
            RecordMetadata sendResults = kafkaProducer.send(new org.apache.kafka.clients.producer.ProducerRecord<>(topicName, key, value))
                    .get(5, TimeUnit.SECONDS);
            logger.info("Message sent to topic: {}, key: {}, value: {}, offset : {}, partition: {}", topicName, key, value, sendResults.offset(), sendResults.partition());
        } catch (Exception e) {
            logger.error("Error sending message to topic: {}, key: {}, value: {}", topicName, key, value, e);
            throw new RuntimeException("Failed to send message", e);
        }
    }

    private synchronized List<ConsumerRecord<String, String>> getRecordAtOffset(TopicPartition topicPartition, long offset) {
        var partitions = Collections.singletonList(topicPartition);
        kafkaConsumer.assign(partitions);
        kafkaConsumer.seek(topicPartition, offset);

        var rawRecords = new ArrayList<ConsumerRecord<String, String>>();
        rawRecords.addAll(kafkaConsumer.poll(DEFAULT_POLL_TIMEOUT).records(topicPartition));
        return rawRecords;
    }

    public synchronized List<ConsumerRecord<String, String>> getRecordsFromTopic(TopicPartition topicPartition) {
        logger.info("Fetching records from topic: {}, partition: {}", topicPartition.topic(), topicPartition.partition());
        kafkaConsumer.assign(Collections.singletonList(topicPartition));
        kafkaConsumer.seekToBeginning(Collections.singletonList(topicPartition));
        logger.info("Seeked to beginning of topic: {}, partition: {}", topicPartition.topic(), topicPartition.partition());
        List<ConsumerRecord<String, String>> records = new ArrayList<>();
        int pollCount = 0;

        while (pollCount < DEFAULT_MAX_POLLS) {
            var polledRecords = kafkaConsumer.poll(DEFAULT_POLL_TIMEOUT).records(topicPartition);
            logger.info("Polled {} records from topic: {}, partition: {}", polledRecords.size(), topicPartition.topic(), topicPartition.partition());
            if (polledRecords.isEmpty()) {
                break;
            }
            records.addAll(polledRecords);
            pollCount++;
        }
        return records;
    }
}

package com.kafkatest.kaffyapp.service;

import com.kafkatest.kaffyapp.dto.message.PartitionMessage;

import java.util.List;

public interface MessageService {

    List<PartitionMessage> getMessageAtOffset(String topicName, int partition, long offset);

    List<PartitionMessage> getMessagesFromATopicPartition(String topicName, int partition);

    List<PartitionMessage> getMessagesFromTopic(String topicName);

    void sendMessage(String topicName, String key, String value);
}

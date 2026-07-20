package com.kafkatest.kaffyapp.service;

import com.kafkatest.kaffyapp.dto.topic.CreateTopicRequest;
import com.kafkatest.kaffyapp.dto.topic.InternalTopicsInfo;
import com.kafkatest.kaffyapp.dto.topic.TopicDetails;
import com.kafkatest.kaffyapp.dto.topic.TopicInfo;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutionException;

public interface TopicService {

    Set<String> getAllTopics();

    List<TopicInfo> getTopics(String searchFilter);

    List<InternalTopicsInfo> getTopicListing();

    void createTopic(CreateTopicRequest request) throws ExecutionException, InterruptedException;

    void deleteTopic(String topicName);

    TopicDetails getTopicDetails(String topicName);
}

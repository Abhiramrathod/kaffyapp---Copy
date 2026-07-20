package com.kafkatest.kaffyapp.service.mapper;

import com.kafkatest.kaffyapp.dto.message.PartitionMessage;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.common.header.Headers;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class MessageMapper {
    private static final Logger logger = LoggerFactory.getLogger(MessageMapper.class);

    public Map<String, String> headersToMap(Headers headers) {
        if (headers == null) {
            return Collections.emptyMap();
        }
        Map<String, String> headersMap = new HashMap<>();
        for (var header : headers) {
            final var value = header.value();
            headersMap.put(header.key(), (value == null) ? null : new String(value));
        }
        logger.debug("Converted {} headers to map", headersMap.size());
        return headersMap;
    }

    public PartitionMessage convertToPartitionMessage(ConsumerRecord<String, String> record) {
        PartitionMessage partitionMessage = new PartitionMessage();
        partitionMessage.setOffset(record.offset());
        partitionMessage.setKey(record.key());
        partitionMessage.setValue(record.value());
        partitionMessage.setTimestamp(new Date(record.timestamp()));
        partitionMessage.setHeaders(headersToMap(record.headers()));
        partitionMessage.setPartition(record.partition());
        partitionMessage.setTopic(record.topic());
        return partitionMessage;
    }
}

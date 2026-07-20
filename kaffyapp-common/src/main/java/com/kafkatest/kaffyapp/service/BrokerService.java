package com.kafkatest.kaffyapp.service;

import com.kafkatest.kaffyapp.dto.cluster.BrokerInfo;

import java.util.List;

public interface BrokerService {

    List<BrokerInfo> getBrokers();
}

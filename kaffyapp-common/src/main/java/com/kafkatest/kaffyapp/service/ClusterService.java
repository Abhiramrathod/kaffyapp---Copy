package com.kafkatest.kaffyapp.service;

import com.kafkatest.kaffyapp.dto.cluster.ClusterDescription;
import com.kafkatest.kaffyapp.dto.cluster.ClusterInfo;

import java.util.concurrent.ExecutionException;

public interface ClusterService {

    ClusterDescription getClusterDescription() throws ExecutionException, InterruptedException;

    ClusterInfo getClusterInfo() throws ExecutionException, InterruptedException;
}

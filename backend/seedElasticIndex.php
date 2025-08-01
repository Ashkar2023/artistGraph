<?php

require 'vendor/autoload.php';

use Elastic\Elasticsearch\ClientBuilder;
use MongoDB\Client as MongoClient;
use Dotenv\Dotenv;

$dotenv = Dotenv::createImmutable(__DIR__);
$dotenv->load();

$es = ClientBuilder::create()
    ->setHosts([$_ENV['ES_URI']])
    ->setApiKey($_ENV['ES_URI'])
    ->build();

try {
    $es->indices()->delete(['index' => 'artists']);
    echo "Deleted old index\n";
} catch (\Exception $e) {
    echo "Index might not exist, skipping delete\n";
}

$es->indices()->create([
    'index' => 'artists',
    'body' => [
        'settings' => [
            'analysis' => [
                'filter' => [
                    'autocomplete_filter' => [
                        'type' => 'edge_ngram',
                        'min_gram' => 1,
                        'max_gram' => 20,
                    ]
                ],
                'analyzer' => [
                    'autocomplete' => [
                        'type' => 'custom',
                        'tokenizer' => 'standard',
                        'filter' => ['lowercase', 'autocomplete_filter']
                    ],
                    'autocomplete_search' => [
                        'type' => 'custom',
                        'tokenizer' => 'standard',
                        'filter' => ['lowercase']
                    ]
                ]
            ]
        ],
        'mappings' => [
            'properties' => [
                'artist_name' => [
                    'type' => 'text',
                    'analyzer' => 'autocomplete',
                    'search_analyzer' => 'autocomplete_search'
                ],
                'country' => [
                    'type' => 'keyword'
                ],
                'artist_id' => [
                    'type' => 'keyword'
                ],
                'artist_img' => [
                    'type' => 'keyword'
                ],
                'artist_genre' => [
                    'type' => 'keyword'
                ]
            ]
        ]
    ]
]);

echo "Created new index with autocomplete analyzer\n";

$mongo = new MongoClient($_ENV['MONGO_URI']);
$collection = $mongo->selectDatabase($_ENV['MONGO_DB'])->selectCollection($_ENV['MONGO_COLLECTION']);

$cursor = $collection->find([], ['batchSize' => 500]);
$bulkData = [];
$count = 0;

foreach ($cursor as $doc) {
    $doc['_id'] = (string)$doc['_id']; // Convert Mongo ID to string

    $bulkData[] = ['index' => ['_index' => 'artists']];
    $bulkData[] = [
        'artist_name' => $doc['artist_name'] ?? '',
        'country' => $doc['country'] ?? '',
        'artist_id' => $doc['artist_id'] ?? '',
        'artist_img' => $doc['artist_img'] ?? '',
        'artist_genre' => $doc['artist_genre'] ?? []
    ];

    $count++;

    if ($count % 500 === 0) {
        $es->bulk(['body' => $bulkData]);
        echo "Inserted $count docs...\n";
        $bulkData = [];
    }
}

if (!empty($bulkData)) {
    $es->bulk(['body' => $bulkData]);
    echo "Final flush: Inserted total $count docs\n";
}

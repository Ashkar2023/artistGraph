<?php

require 'vendor/autoload.php';

use Elastic\Elasticsearch\ClientBuilder;

header("Access-Control-Allow-Origin: {$_ENV['FRONTEND_URL']}");
header('Content-Type: application/json');

$search = trim($_GET['query']) ?? '';
$page = intval($_GET['page'] ?? 1);
$perPage = 10;

if (!$search) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing search term']);
    exit;
}

$es = ClientBuilder::create()->setHosts([$_ENV['ES_URI']])
    // ->setApiKey($_ENV['ES_API_KEY'])
    ->build();

$from = ($page - 1) * $perPage;

try {
    $response = $es->search([
        'index' => 'artists',
        'body' => [
            'from' => $from,
            'size' => $perPage,
            'query' => [
                'match' => [
                    'artist_name' => [
                        'query' => $search,
                        'operator' => 'and', // Ensures better match relevance
                        'fuzziness' => 'AUTO' // Allows typo tolerance
                    ]
                ]
            ],
            'sort' => [
                '_score' => 'desc',
            ]
        ]
    ]);

    $hits = $response['hits']['hits'];
    $results = array_map(fn($hit) => $hit['_source'], $hits);
    echo json_encode($results);
} catch (\Exception $e) {
    http_response_code(400);
    echo json_encode(['error' => 'Search failed', 'details' => $e->getMessage()]);
}

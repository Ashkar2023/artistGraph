<?php

require "vendor/autoload.php";

use MongoDB\Client;
use MongoDB\Driver\ServerApi;
use Dotenv\Dotenv;
use MongoDB\Builder\Expression\SplitOperator;

$dotenv = Dotenv::createImmutable(__DIR__);
$dotenv->load();

$apiVersion = new ServerApi(ServerApi::V1);

$mongo = new Client($_ENV["MONGO_URI"],[],["serverAapi"=>$apiVersion]);
$collection = $mongo
    ->selectDatabase($_ENV["MONGO_DB"])
    ->selectCollection($_ENV["MONGO_COLLECTION"]);

$filename = __DIR__ .  DIRECTORY_SEPARATOR . 'Artists.csv';
$resource = fopen($filename, 'r');

$headers = fgetcsv($resource);
$headers = array_filter($headers, fn($h) => trim($h) !== "");

$artist_data = [];
$count = 0;
$BATCH_SIZE = 1000;

while (($row = fgetcsv($resource)) && $count < 100000) {
    $doc = array_combine($headers, array_slice($row, 0, count($headers)));
    $doc["artist_genre"]=array_map('trim',explode(",",$doc["artist_genre"]));
    $artist_data[] = $doc;
    $count++;
}

fclose($resource);

$chunks = array_chunk($artist_data, $BATCH_SIZE);
$totalInserted = 0;
$startTime = time();

foreach ($chunks as $index=>$batch) {
    try {
        $result = $collection->insertMany($batch, ['ordered' => true]);
        $totalInserted += $result->getInsertedCount();
        echo "batch".$index." : ✅\n";
    } catch (MongoDB\Driver\Exception\BulkWriteException $e) {
        $result = $e->getWriteResult();
        $totalInserted += $result->getInsertedCount();

        foreach ($result->getWriteErrors() as $error) {
            echo "❌ Write error at index {$error->getIndex()}: {$error->getMessage()}\n";
        }
    } catch (Exception $e) {
        echo "❌ Unexpected error: " . $e->getMessage() . "\n";
    }
}

$endTime = time();
echo "⏱️ Time Taken = " . ($endTime - $startTime) . " seconds\n";
echo "✅ Total Inserted = $totalInserted\n";
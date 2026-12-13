<?php

declare(strict_types=1);

namespace Vibi\T3zip\Tests\Unit\ContextMenu;

use PHPUnit\Framework\TestCase;
use TYPO3\CMS\Core\Resource\ProcessedFile;
use Vibi\T3zip\ContextMenu\ItemProviders\ItemProvider;

final class ItemProviderTest extends TestCase
{
    /** @test */
    public function processedFilesCannotBeUnpacked(): void
    {
        $provider = (new \ReflectionClass(ItemProvider::class))->newInstanceWithoutConstructor();
        $processedFile = $this->getMockBuilder(ProcessedFile::class)->disableOriginalConstructor()->getMock();
        (new \ReflectionProperty(ItemProvider::class, 'record'))->setValue($provider, $processedFile);

        self::assertFalse((new \ReflectionMethod(ItemProvider::class, 'canBeUnpacked'))->invoke($provider));
    }
}

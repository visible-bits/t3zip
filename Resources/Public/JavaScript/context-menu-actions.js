class UnzipFile {
    async unzipFile(table, uid, attributes) {
        if (table !== 'sys_file') {
            return;
        }

        const url = new URL(TYPO3.settings.ajaxUrls.vibi_unpack_contextmenu_unzip, window.location.href);
        url.searchParams.set('file', uid);

        let result;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Unzip request failed: ${response.status}`);
            }
            result = await response.text();
            if (result !== '' && result !== 'ERROR') {
                throw new Error('Unexpected unzip response');
            }
        } catch (error) {
            console.error('Unzip request failed', error);
            top.TYPO3.Notification.error(attributes.label_error_head, attributes.label_error_sub);
            return;
        }

        top.TYPO3.Backend.ContentContainer.refresh();
        top.document.dispatchEvent(new CustomEvent('typo3:filestoragetree:refresh'));

        if (result !== 'ERROR') {
            top.TYPO3.Notification.success(attributes.label_success_head, attributes.label_success_sub, 5);
        }
    }
}

export default new UnzipFile();

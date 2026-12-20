import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import CodeBlock from '@theme/CodeBlock';
import TabItem from '@theme/TabItem';
import Tabs from '@theme/Tabs';

import { PackageSkills } from '../../config/SkillsParser';
import SkillsNotAvailable from '../SkillsNotAvailable';

const InstallSkillModulesCommand: React.FC = () => {

    const { siteConfig } = useDocusaurusContext();

    const packages = siteConfig.customFields.skills as Array<PackageSkills>;

    if (packages.length === 0) {
        return <SkillsNotAvailable />;
    }

    const names = packages.map(({ name }) => name).join(' ');

    return (
        <Tabs groupId="npm2yarn">
            <TabItem value="npm" label="npm">
                <CodeBlock language="shell" title="Terminal">{ `npm install --save-dev ${ names }` }</CodeBlock>
            </TabItem>
            <TabItem value="yarn" label="Yarn">
                <CodeBlock language="shell" title="Terminal">{ `yarn add --dev ${ names }` }</CodeBlock>
            </TabItem>
            <TabItem value="pnpm" label="pnpm">
                <CodeBlock language="shell" title="Terminal">{ `pnpm add --save-dev ${ names }` }</CodeBlock>
            </TabItem>
        </Tabs>
    );
};

export default InstallSkillModulesCommand;

import AvailableSkills from '@site/src/components/AvailableSkills';
import AuthorBio from '@site/src/components/AuthorBio';
import ArticleComingSoon from '@site/src/components/ArticleComingSoon'
import BrowserWindow from '@site/src/components/BrowserWindow'
import CurrentNodeVersion from '@site/src/components/CurrentNodeVersion'
import DependencyTypeDescription from '@site/src/components/DependencyTypeDescription'
import DynamicCodeBlock from '@site/src/components/DynamicCodeBlock';
import DynamicPackageJson from '@site/src/components/DynamicPackageJson';
import Figure from '@site/src/components/Figure'
import InstallSkillModulesCommand from '@site/src/components/InstallSkillModulesCommand';
import InstallSkillsCommand from '@site/src/components/InstallSkillsCommand';
import NpmLink from '@site/src/components/NpmLink'
import SupportedNodeVersions from '@site/src/components/SupportedNodeVersions'
import SemanticVersionRangeDescription from '@site/src/components/SemanticVersionRangeDescription'
import SupportedIntegrationVersion from '@site/src/components/SupportedIntegrationVersion';
import CodeBlock from '@theme/CodeBlock';
import Image from '@theme/IdealImage';
import MDXComponents from '@theme-original/MDXComponents'
import TabItem from '@theme-original/TabItem'
import Tabs from '@theme-original/Tabs'

export default {
    // Re-use the default mapping
    ...MDXComponents,
    AuthorBio,
    AvailableSkills,
    ArticleComingSoon,
    BrowserWindow,
    CurrentNodeVersion,
    CodeBlock,
    DependencyTypeDescription,
    DynamicCodeBlock,
    DynamicPackageJson,
    Image,
    InstallSkillModulesCommand,
    InstallSkillsCommand,
    NpmLink,
    Tabs,
    TabItem,
    SemanticVersionRangeDescription,
    SupportedIntegrationVersion,
    SupportedNodeVersions,
    Figure
}

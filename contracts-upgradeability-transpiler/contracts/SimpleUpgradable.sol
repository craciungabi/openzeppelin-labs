pragma solidity ^0.8.20;
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

contract NoInheritanceUpgradable is Initializable {
    function initialize() external initializer {
        __NoInheritance_init(true);
    }

    function __NoInheritance_init(bool callChain) internal onlyInitializing {

    }

}

contract SimpleUpgradable is Initializable {
    function initialize(uint256 num) external initializer {
        __Simple_init(true, num);
    }

    function __Simple_init(bool callChain, uint256 num) internal onlyInitializing {

        local = 564;
        hello = "hello";
        test = true;

        count = num;

    }

    uint256 public count;
    uint256 private local ;
    string private hello ;
    bool public test ;
    uint256 constant const = 32**22 + 8;

    function getHello() public view returns (string memory) {
        return hello;
    }
}

contract DiamondAUpgradable is Initializable {

    function __DiamondA_init(bool callChain, bool _bar) internal onlyInitializing {

        foo = 42;

        bar = _bar;

    }

    uint256 private foo ;
    bool public bar;

}

abstract contract DiamondB1Upgradable is Initializable, DiamondAUpgradable {

    function __DiamondB1_init(bool callChain) internal onlyInitializing {

    }
}

abstract contract DiamondB2Upgradable is Initializable, DiamondAUpgradable {

    function __DiamondB2_init(bool callChain, string memory _foo) internal onlyInitializing {

        foo = _foo;

    }

    string public foo;

}

contract DiamondCUpgradable is Initializable, DiamondB1Upgradable, DiamondB2Upgradable {
    function initialize() external initializer {
        __DiamondC_init(true);
    }

    function __DiamondC_init(bool callChain) internal onlyInitializing {
        if(callChain) {
            DiamondAUpgradable.__DiamondA_init(false, true);
            DiamondB1Upgradable.__DiamondB1_init(false);
            DiamondB2Upgradable.__DiamondB2_init(false, "hello");
        }

    }

}

contract InheritanceWithParamsParentUpgradable is Initializable {

    function __InheritanceWithParamsParent_init(bool callChain, bool foo, uint256 bar) internal onlyInitializing {

    }

}

contract InheritanceWithParamsConstructorChildUpgradable is Initializable, InheritanceWithParamsParentUpgradable {
    function initialize() external initializer {
        __InheritanceWithParamsConstructorChild_init(true);
    }

    function __InheritanceWithParamsConstructorChild_init(bool callChain) internal onlyInitializing {
        if(callChain) {
            InheritanceWithParamsParentUpgradable.__InheritanceWithParamsParent_init(false, true, 564);
        }

    }

}

contract InheritanceWithParamsClassChildUpgradable is Initializable,
    InheritanceWithParamsParentUpgradable
{
    function initialize() external initializer {
        __InheritanceWithParamsClassChild_init(true);
    }

    function __InheritanceWithParamsClassChild_init(bool callChain) internal onlyInitializing {
        if(callChain) {
            InheritanceWithParamsParentUpgradable.__InheritanceWithParamsParent_init(false, false, 87);
        }

    }

}

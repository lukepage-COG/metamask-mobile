class ContractAddressRegistry {
  #addresses: Record<string, string> = {};

  storeNewContractAddress(contractName: string, contractAddress: string): void {
    this.#addresses[contractName] = contractAddress;
  }

  getContractAddress(contractName: string): string {
    return this.#addresses[contractName];
  }
}

export default ContractAddressRegistry;
